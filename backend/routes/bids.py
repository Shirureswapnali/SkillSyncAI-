
import uuid
import math
from datetime import datetime, timezone

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import User, Project


bids_bp = Blueprint("bids", __name__, url_prefix="/api")

# Temporary in-memory storage.
# Structure: { project_id: [bid, bid, ...] }
bids_store = {}


def authenticated_user():
    return db.session.get(User, get_jwt_identity())


def find_bid(bid_id):
    for project_id, project_bids in bids_store.items():
        for bid in project_bids:
            if bid["id"] == bid_id:
                return project_id, bid

    return None, None


# Developer submits a bid.
@bids_bp.route("/projects/<string:project_id>/bids", methods=["POST"])
@jwt_required()
def create_bid(project_id):
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Developer":
        return jsonify({
            "success": False,
            "message": "Only Developers can submit bids."
        }), 403

    project = db.session.get(Project, project_id)

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found."
        }), 404

    if project.client_id == user.id:
        return jsonify({
            "success": False,
            "message": "You cannot bid on your own project."
        }), 403

    if project.status != "Open":
        return jsonify({
            "success": False,
            "message": "This project is not open for bidding."
        }), 400

    if project.bidding_deadline:
        deadline = project.bidding_deadline

        if deadline.tzinfo is None:
            deadline = deadline.replace(tzinfo=timezone.utc)

        if datetime.now(timezone.utc) >= deadline:
            return jsonify({
                "success": False,
                "message": "The bidding deadline has passed."
            }), 400

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "A valid JSON body is required."
        }), 400

    try:
        amount = float(data.get("amount"))

        if not math.isfinite(amount) or amount <= 0:
            raise ValueError()

    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "Please enter a valid bidding amount."
        }), 400

    if amount < float(project.budget_min) or amount > float(project.budget_max):
        return jsonify({
            "success": False,
            "message": (
                f"Your bid must be between "
                f"{project.budget_min:,.0f} and {project.budget_max:,.0f}."
            )
        }), 400

    proposal = data.get("proposal", "")

    if not isinstance(proposal, str) or len(proposal.strip()) < 10:
        return jsonify({
            "success": False,
            "message": "Proposal must contain at least 10 characters."
        }), 400

    project_bids = bids_store.setdefault(project_id, [])

    # One bid per developer per project for now.
    existing_bid = next(
        (bid for bid in project_bids if bid["developer_id"] == user.id),
        None
    )

    if existing_bid:
        return jsonify({
            "success": False,
            "message": "You have already submitted a bid for this project."
        }), 409

    bid = {
        "id": str(uuid.uuid4()),
        "project_id": project.id,
        "project_title": project.title,
        "developer_id": user.id,
        "developer_name": user.name,
        "amount": amount,
        "proposal": proposal.strip(),
        "status": "Pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    project_bids.append(bid)

    return jsonify({
        "success": True,
        "message": "Your bid has been submitted successfully.",
        "bid": bid
    }), 201


# Client views bids submitted for their project.
@bids_bp.route("/projects/<string:project_id>/bids", methods=["GET"])
@jwt_required()
def get_project_bids(project_id):
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Client":
        return jsonify({
            "success": False,
            "message": "Only Clients can view project bids."
        }), 403

    project = db.session.get(Project, project_id)

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found."
        }), 404

    if project.client_id != user.id:
        return jsonify({
            "success": False,
            "message": "You are not authorized to view these bids."
        }), 403

    project_bids = bids_store.get(project_id, [])

    return jsonify({
        "success": True,
        "bids": project_bids,
        "count": len(project_bids)
    }), 200


# Developer views their own submitted bids.
@bids_bp.route("/my-bids", methods=["GET"])
@jwt_required()
def get_my_bids():
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Developer":
        return jsonify({
            "success": False,
            "message": "Only Developers can view their bids."
        }), 403

    my_bids = []

    for project_bids in bids_store.values():
        for bid in project_bids:
            if bid["developer_id"] == user.id:
                my_bids.append(bid)

    my_bids.sort(
        key=lambda bid: bid["created_at"],
        reverse=True
    )

    return jsonify({
        "success": True,
        "bids": my_bids,
        "count": len(my_bids)
    }), 200


# Client accepts or rejects a developer's bid.
@bids_bp.route("/bids/<string:bid_id>/status", methods=["PATCH"])
@jwt_required()
def update_bid_status(bid_id):
    user = authenticated_user()

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Client":
        return jsonify({
            "success": False,
            "message": "Only Clients can update bid status."
        }), 403

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "A valid JSON body is required."
        }), 400

    new_status = data.get("status")

    if new_status not in ["Accepted", "Rejected"]:
        return jsonify({
            "success": False,
            "message": "Status must be Accepted or Rejected."
        }), 400

    project_id, bid = find_bid(bid_id)

    if not bid:
        return jsonify({
            "success": False,
            "message": "Bid not found."
        }), 404

    project = db.session.get(Project, project_id)

    if not project or project.client_id != user.id:
        return jsonify({
            "success": False,
            "message": "You are not authorized to update this bid."
        }), 403

    if bid["status"] != "Pending":
        return jsonify({
            "success": False,
            "message": "This bid has already been reviewed."
        }), 409

    bid["status"] = new_status

    return jsonify({
        "success": True,
        "message": f"Bid {new_status.lower()} successfully.",
        "bid": bid
    }), 200
