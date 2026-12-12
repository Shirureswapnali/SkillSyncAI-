
import uuid

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from extensions import db
from models import User, Project, Review


reviews_bp = Blueprint(
    "reviews",
    __name__,
    url_prefix="/api/reviews"
)


def authenticated_user():
    user_id = get_jwt_identity()
    return db.session.get(User, str(user_id))


def review_response(review):
    return {
        "id": review.id,
        "project_id": review.project_id,
        "project_title": review.project.title,
        "client_id": review.client_id,
        "client_name": review.client.name,
        "developer_id": review.developer_id,
        "developer_name": review.developer.name,
        "rating": review.rating,
        "comment": review.comment or "",
        "created_at": (
            review.created_at.isoformat()
            if review.created_at else None
        )
    }


# --------------------------------------------------
# GET ALL REVIEWS FOR LOGGED-IN USER
# --------------------------------------------------

@reviews_bp.get("")
@jwt_required()
def get_reviews():

    user = authenticated_user()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.role == "Developer":

        reviews = (
            Review.query
            .filter_by(developer_id=user.id)
            .order_by(Review.created_at.desc())
            .all()
        )

    elif user.role == "Client":

        reviews = (
            Review.query
            .filter_by(client_id=user.id)
            .order_by(Review.created_at.desc())
            .all()
        )

    else:
        return jsonify({"error": "Access denied"}), 403

    average_rating = None

    if user.role == "Developer":

        average_rating = (
            db.session.query(func.avg(Review.rating))
            .filter_by(developer_id=user.id)
            .scalar()
        )

    return jsonify({
        "reviews": [
            review_response(review)
            for review in reviews
        ],
        "total_reviews": len(reviews),
        "average_rating": (
            round(float(average_rating), 2)
            if average_rating is not None else 0
        )
    }), 200


# --------------------------------------------------
# GET COMPLETED PROJECTS ELIGIBLE FOR REVIEW
# --------------------------------------------------

@reviews_bp.get("/eligible-projects")
@jwt_required()
def get_eligible_projects():

    user = authenticated_user()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.role != "Client":
        return jsonify({
            "error": "Only Clients can review completed projects"
        }), 403

    projects = (
        Project.query
        .filter_by(client_id=user.id)
        .filter(func.lower(Project.status) == "completed")
        .all()
    )

    eligible = []

    for project in projects:

        if not project.awarded_developer_id:
            continue

        existing_review = Review.query.filter_by(
            project_id=project.id
        ).first()

        if existing_review:
            continue

        developer = db.session.get(
            User,
            project.awarded_developer_id
        )

        if not developer or developer.role != "Developer":
            continue

        eligible.append({
            "project_id": project.id,
            "project_title": project.title,
            "developer_id": developer.id,
            "developer_name": developer.name
        })

    return jsonify({
        "projects": eligible
    }), 200


# --------------------------------------------------
# CREATE A REVIEW
# Rating is required; written comment is optional.
# --------------------------------------------------

@reviews_bp.post("")
@jwt_required()
def create_review():

    user = authenticated_user()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.role != "Client":
        return jsonify({
            "error": "Only Clients can submit reviews"
        }), 403

    data = request.get_json(silent=True) or {}

    project_id = data.get("project_id")
    rating = data.get("rating")
    comment = data.get("comment", "")

    # Validate project ID
    if not project_id:
        return jsonify({
            "error": "Project ID is required"
        }), 400

    # Validate rating
    if (
        isinstance(rating, bool)
        or not isinstance(rating, int)
        or rating < 1
        or rating > 5
    ):
        return jsonify({
            "error": "Rating must be a whole number between 1 and 5"
        }), 400

    # Validate optional comment
    if comment is None:
        comment = ""

    if not isinstance(comment, str):
        return jsonify({
            "error": "Comment must be text"
        }), 400

    comment = comment.strip()

    if len(comment) > 2000:
        return jsonify({
            "error": "Review comment cannot exceed 2000 characters"
        }), 400

    # Find project
    project = db.session.get(
        Project,
        str(project_id)
    )

    if not project:
        return jsonify({
            "error": "Project not found"
        }), 404

    # Verify project ownership
    if project.client_id != user.id:
        return jsonify({
            "error": "You can only review your own projects"
        }), 403

    # Verify project completion
    if str(project.status).lower() != "completed":
        return jsonify({
            "error": "You can review a project only after it is completed"
        }), 400

    # Verify awarded developer
    if not project.awarded_developer_id:
        return jsonify({
            "error": "This project has no awarded Developer"
        }), 400

    developer = db.session.get(
        User,
        project.awarded_developer_id
    )

    if not developer or developer.role != "Developer":
        return jsonify({
            "error": "The awarded Developer could not be found"
        }), 400

    # Prevent duplicate reviews
    existing_review = Review.query.filter_by(
        project_id=project.id
    ).first()

    if existing_review:
        return jsonify({
            "error": "This project has already been reviewed"
        }), 409

    # Create review
    review = Review(
        id=str(uuid.uuid4()),
        project_id=project.id,
        client_id=user.id,
        developer_id=developer.id,
        rating=rating,
        comment=comment
    )

    db.session.add(review)

    try:

        db.session.flush()

        # Recalculate developer's average rating
        average_rating = (
            db.session.query(func.avg(Review.rating))
            .filter_by(developer_id=developer.id)
            .scalar()
        )

        developer.rating = round(
            float(average_rating), 2
        )

        db.session.commit()

    except IntegrityError:

        db.session.rollback()

        return jsonify({
            "error": "A review for this project already exists"
        }), 409

    return jsonify({
        "message": "Review submitted successfully",
        "review": review_response(review)
    }), 201
