
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

from extensions import db
from models import User, Notification, Project


notifications_bp = Blueprint(
    "notifications",
    __name__,
    url_prefix="/api/notifications"
)


@notifications_bp.route("", methods=["GET"])
@jwt_required()
def get_notifications():
    user = db.session.get(User, get_jwt_identity())

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    if user.role != "Developer":
        return jsonify({
            "success": False,
            "message": "Notifications are available for Developers only."
        }), 403

    notifications = db.session.scalars(
        db.select(Notification)
        .where(Notification.recipient_id == user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
    ).all()

    unread_count = db.session.scalar(
        db.select(func.count(Notification.id)).where(
            Notification.recipient_id == user.id,
            Notification.is_read.is_(False)
        )
    )

    result = []

    for notification in notifications:
        project = db.session.get(Project, notification.project_id)

        result.append({
            "id": notification.id,
            "project_id": notification.project_id,
            "project_title": project.title if project else "Project",
            "client_name": (
                project.client.name
                if project and project.client
                else "Client"
            ),
            "title": notification.title,
            "message": notification.message,
            "is_read": notification.is_read,
            "created_at": (
                notification.created_at.isoformat()
                if notification.created_at else None
            )
        })

    return jsonify({
        "success": True,
        "notifications": result,
        "unread_count": unread_count or 0
    }), 200


@notifications_bp.route(
    "/<string:notification_id>/read",
    methods=["PATCH"]
)
@jwt_required()
def mark_notification_read(notification_id):
    user = db.session.get(User, get_jwt_identity())

    if not user:
        return jsonify({
            "success": False,
            "message": "User account not found."
        }), 404

    notification = db.session.scalar(
        db.select(Notification).where(
            Notification.id == notification_id,
            Notification.recipient_id == user.id
        )
    )

    if not notification:
        return jsonify({
            "success": False,
            "message": "Notification not found."
        }), 404

    notification.is_read = True
    db.session.commit()

    unread_count = db.session.scalar(
        db.select(func.count(Notification.id)).where(
            Notification.recipient_id == user.id,
            Notification.is_read.is_(False)
        )
    )

    return jsonify({
        "success": True,
        "message": "Notification marked as read.",
        "unread_count": unread_count or 0
    }), 200
