
from datetime import datetime, timezone

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_

from extensions import db
from models import User, Project, Bid
from routes.projects import project_response


dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.route("", methods=["GET"])
@jwt_required()
def get_dashboard():
    user = db.session.get(User, get_jwt_identity())

    if not user:
        return jsonify({"success": False, "message": "User not found."}), 404

    if user.role == "Client":
        projects = db.session.scalars(
            db.select(Project)
            .where(Project.client_id == user.id)
            .order_by(Project.created_at.desc())
        ).all()

        project_ids = [project.id for project in projects]

        bids = (
            db.session.scalars(
                db.select(Bid).where(Bid.project_id.in_(project_ids))
            ).all()
            if project_ids else []
        )

        active_projects = sum(1 for project in projects if project.status == "Open")
        average_match = (
            round(sum((bid.relevance_score or 0) for bid in bids) / len(bids))
            if bids else 0
        )
        decisions_made = sum(
            1 for project in projects
            if project.awarded_developer_id is not None
        )

        return jsonify({
            "success": True,
            "role": "Client",
            "stats": {
                "activeProjects": active_projects,
                "totalBids": len(bids),
                "averageMatch": average_match,
                "decisionsMade": decisions_made
            },
            "recentProjects": [project_response(p) for p in projects[:4]],
            "activity": [],
            "chartData": []
        }), 200

    if user.role == "Developer":
        developer_bids = db.session.scalars(
            db.select(Bid).where(Bid.developer_id == user.id)
        ).all()

        bid_project_ids = {bid.project_id for bid in developer_bids}

        now = datetime.now(timezone.utc)

        open_projects = db.session.scalars(
            db.select(Project)
            .where(
                Project.status == "Open",
                or_(
                    Project.bidding_deadline.is_(None),
                    Project.bidding_deadline > now
                )
            )
            .order_by(Project.created_at.desc())
        ).all()

        developer_skills = {
            skill.strip().lower()
            for skill in (user.skills or [])
            if isinstance(skill, str) and skill.strip()
        }

        matching_projects = []

        for project in open_projects:
            if project.id in bid_project_ids:
                continue

            eligibility = project.eligibility or {}
            required_skills = eligibility.get("requiredSkills", [])
            project_skills = required_skills or project.tech_stack or []

            normalized_project_skills = {
                skill.strip().lower()
                for skill in project_skills
                if isinstance(skill, str) and skill.strip()
            }

            if developer_skills.intersection(normalized_project_skills):
                matching_projects.append(project)

        pending_bids = sum(
            1 for bid in developer_bids if bid.status == "Pending"
        )

        average_relevance = (
            round(
                sum((bid.relevance_score or 0) for bid in developer_bids)
                / len(developer_bids)
            )
            if developer_bids else 0
        )

        unique_bid_project_ids = {bid.project_id for bid in developer_bids}

        won_projects = {
            project.id
            for project in db.session.scalars(
                db.select(Project).where(
                    Project.awarded_developer_id == user.id
                )
            ).all()
            if project.id in unique_bid_project_ids
        }

        win_rate = (
            round(len(won_projects) / len(unique_bid_project_ids) * 100)
            if unique_bid_project_ids else 0
        )

        return jsonify({
            "success": True,
            "role": "Developer",
            "stats": {
                "eligibleProjects": len(matching_projects),
                "openBids": pending_bids,
                "averageRelevance": average_relevance,
                "winRate": win_rate
            },
            "recentProjects": [
                project_response(p) for p in matching_projects[:4]
            ],
            "activity": [],
            "chartData": []
        }), 200

    return jsonify({
        "success": False,
        "message": "Not authorized."
    }), 403
