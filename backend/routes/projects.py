
import uuid
from datetime import datetime, timezone

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_, cast, String, delete

from extensions import db
from models import User, Project, Notification

projects_bp = Blueprint("projects", __name__, url_prefix="/api/projects")


# --------------------------------------------------
# UTC TIMESTAMP HANDLING
# --------------------------------------------------

def utc_isoformat(value):
    """
    Convert database datetime values into timezone-aware UTC ISO strings.

    SQLite may return naive datetime values even when the
    SQLAlchemy column uses DateTime(timezone=True).
    Our application stores these values as UTC.
    """
    if value is None:
        return None

    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    else:
        value = value.astimezone(timezone.utc)

    return value.isoformat().replace("+00:00", "Z")


def parse_deadline(value):
    """
    Parse an incoming ISO deadline and normalize it to UTC.
    """
    if not value:
        return None

    if not isinstance(value, str):
        raise ValueError("Invalid deadline format.")

    deadline = datetime.fromisoformat(
        value.replace("Z", "+00:00")
    )

    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    else:
        deadline = deadline.astimezone(timezone.utc)

    return deadline


# --------------------------------------------------
# PROJECT RESPONSE
# --------------------------------------------------

def project_response(project):
    eligibility = project.eligibility or {}
    tech_stack = project.tech_stack or []
    required_skills = eligibility.get("requiredSkills", [])

    return {
        "id": project.id,
        "client_id": project.client_id,
        "client_name": project.client.name if project.client else None,
        "title": project.title,
        "description": project.description,
        "tech_stack": tech_stack,
        "skills": required_skills or tech_stack,
        "category": ", ".join(tech_stack) if tech_stack else "Project",
        "budget_min": project.budget_min,
        "budget_max": project.budget_max,
        "budget": f"{project.budget_min:,.0f} - {project.budget_max:,.0f}",

        # Always return timezone-aware UTC timestamps.
        "bidding_deadline": utc_isoformat(
            project.bidding_deadline
        ),

        "status": project.status,
        "eligibility": eligibility,
        "stability_score": project.stability_score or 0,
        "stability_label": project.stability_label,
        "bid_count": len(project.bids),

        "created_at": utc_isoformat(
            project.created_at
        )
    }


def authenticated_user():
    return db.session.get(User, get_jwt_identity())


# --------------------------------------------------
# GET ALL PROJECTS
# --------------------------------------------------

@projects_bp.route("", methods=["GET"])
@jwt_required()
def list_projects():
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role == "Client":
        query = db.select(Project).filter_by(
            client_id=user.id
        )

    elif user.role == "Developer":
        query = db.select(Project)

    else:
        return jsonify({
            "success": False,
            "message": "Not authorized."
        }), 403

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "").strip()

    if status:
        query = query.filter(Project.status == status)

    if search:
        term = f"%{search}%"

        query = query.filter(
            or_(
                Project.title.ilike(term),
                Project.description.ilike(term),
                cast(Project.tech_stack, String).ilike(term)
            )
        )

    projects = db.session.scalars(
        query.order_by(Project.created_at.desc())
    ).all()

    return jsonify({
        "success": True,
        "projects": [
            project_response(project)
            for project in projects
        ]
    }), 200


# --------------------------------------------------
# CREATE PROJECT
# --------------------------------------------------

@projects_bp.route("", methods=["POST"])
@jwt_required()
def create_project():
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Client":
        return jsonify({
            "success": False,
            "message": "Only Clients can create projects."
        }), 403

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "A valid JSON body is required."
        }), 400

    title = data.get("title")
    description = data.get("description")

    tech_stack = data.get(
        "techStack",
        data.get("tech_stack", [])
    )

    budget_min = data.get(
        "budgetMin",
        data.get("budget_min")
    )

    budget_max = data.get(
        "budgetMax",
        data.get("budget_max")
    )

    eligibility = data.get("eligibility", {})

    deadline_input = data.get(
        "biddingDeadline",
        data.get("bidding_deadline")
    )

    # Validate title.
    if not isinstance(title, str) or not title.strip():
        return jsonify({
            "success": False,
            "message": "Project title is required."
        }), 400

    if len(title.strip()) > 200:
        return jsonify({
            "success": False,
            "message": "Project title cannot exceed 200 characters."
        }), 400

    # Validate description.
    if not isinstance(description, str) or len(description.strip()) < 20:
        return jsonify({
            "success": False,
            "message": "Description must contain at least 20 characters."
        }), 400

    # Validate technology stack.
    if not isinstance(tech_stack, list) or not all(
        isinstance(item, str) for item in tech_stack
    ):
        return jsonify({
            "success": False,
            "message": "Technology stack must be a list of text values."
        }), 400

    # Validate budget.
    try:
        budget_min = float(budget_min)
        budget_max = float(budget_max)

        if budget_min <= 0 or budget_max < budget_min:
            raise ValueError()

    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "Please provide a valid budget range."
        }), 400

    # Validate eligibility.
    if not isinstance(eligibility, dict):
        return jsonify({
            "success": False,
            "message": "Eligibility must be a valid object."
        }), 400

    # Parse and normalize deadline to UTC.
    try:
        deadline = parse_deadline(deadline_input)

    except (ValueError, TypeError, AttributeError):
        return jsonify({
            "success": False,
            "message": "Please provide a valid bidding deadline."
        }), 400

    # Validate required skills.
    required_skills = eligibility.get(
        "requiredSkills",
        []
    )

    if not isinstance(required_skills, list) or not all(
        isinstance(item, str) for item in required_skills
    ):
        return jsonify({
            "success": False,
            "message": "Required skills must be a list of text values."
        }), 400

    # Create project.
    project = Project(
        id=str(uuid.uuid4()),
        client_id=user.id,
        title=title.strip(),
        description=description.strip(),
        tech_stack=[
            item.strip()
            for item in tech_stack
            if item.strip()
        ],
        budget_min=budget_min,
        budget_max=budget_max,
        bidding_deadline=deadline,
        status="Open",
        eligibility=eligibility
    )

    try:
        db.session.add(project)
        db.session.flush()

        # Notify every registered Developer.
        developers = db.session.scalars(
            db.select(User).where(
                User.role == "Developer"
            )
        ).all()

        for developer in developers:
            db.session.add(
                Notification(
                    id=str(uuid.uuid4()),
                    recipient_id=developer.id,
                    project_id=project.id,
                    title="New project posted",
                    message=(
                        f'{user.name} posted a new project: '
                        f'"{project.title}"'
                    ),
                    is_read=False
                )
            )

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Project created successfully.",
            "project": project_response(project)
        }), 201

    except Exception:
        db.session.rollback()

        current_app.logger.exception(
            "Project creation failed"
        )

        return jsonify({
            "success": False,
            "message": "Project could not be created."
        }), 500


# --------------------------------------------------
# GET SINGLE PROJECT
# --------------------------------------------------

@projects_bp.route("/<string:project_id>", methods=["GET"])
@jwt_required()
def get_project(project_id):
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    project = db.session.get(
        Project,
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found."
        }), 404

    if (
        user.role == "Client"
        and project.client_id != user.id
    ):
        return jsonify({
            "success": False,
            "message": "Not authorized to view this project."
        }), 403

    return jsonify({
        "success": True,
        "project": project_response(project)
    }), 200


# --------------------------------------------------
# DELETE PROJECT
# --------------------------------------------------

@projects_bp.route("/<string:project_id>", methods=["DELETE"])
@jwt_required()
def delete_project(project_id):
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Client":
        return jsonify({
            "success": False,
            "message": "Only Clients can delete projects."
        }), 403

    project = db.session.get(
        Project,
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found."
        }), 404

    # Verify project ownership.
    if str(project.client_id) != str(user.id):
        return jsonify({
            "success": False,
            "message": "You are not authorized to delete this project."
        }), 403

    try:
        # Remove notifications referencing this project.
        db.session.execute(
            delete(Notification).where(
                Notification.project_id == project.id
            )
        )

        # Delete project.
        db.session.delete(project)

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Project deleted successfully.",
            "project_id": project_id
        }), 200

    except Exception:
        db.session.rollback()

        current_app.logger.exception(
            "Project deletion failed for project %s",
            project_id
        )

        return jsonify({
            "success": False,
            "message": "Project could not be deleted. Please check related records."
        }), 500
