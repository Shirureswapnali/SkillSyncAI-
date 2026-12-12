
import re
import uuid

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)
from werkzeug.security import generate_password_hash, check_password_hash

from extensions import db
from models import User


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def user_response(user):
    """Return user details without exposing the password hash."""
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "phone": user.phone,
        "profile": user.profile or {},
        "skills": user.skills or [],
        "experience_years": user.experience_years,
        "portfolio_link": user.portfolio_link
    }


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "A valid JSON request body is required."
        }), 400

    name = data.get("username") or data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")
    role = data.get("role")

    # Validate required fields
    if not all([name, email, password, phone, role]):
        return jsonify({
            "success": False,
            "message": "Name, email, password, phone and role are required."
        }), 400

    if not isinstance(name, str) or not isinstance(email, str):
        return jsonify({
            "success": False,
            "message": "Name and email must be text."
        }), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or len(name) > 120:
        return jsonify({
            "success": False,
            "message": "Name must contain between 1 and 120 characters."
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "success": False,
            "message": "Please enter a valid email address."
        }), 400

    if not isinstance(password, str) or len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters."
        }), 400

    if not isinstance(phone, str) or not phone.strip():
        return jsonify({
            "success": False,
            "message": "Please enter a valid phone number."
        }), 400

    phone = phone.strip()

    if len(phone) > 20:
        return jsonify({
            "success": False,
            "message": "Phone number is too long."
        }), 400

    if role not in ["Client", "Developer"]:
        return jsonify({
            "success": False,
            "message": "Role must be Client or Developer."
        }), 400

    # Check whether email already exists
    existing_user = db.session.scalar(
        db.select(User).filter_by(email=email)
    )

    if existing_user:
        return jsonify({
            "success": False,
            "message": "An account with this email already exists."
        }), 409

    # Validate and prepare profile information
    profile_fields = [
        "companyName",
        "industry",
        "projectType",
        "budget",
        "projectDescription",
        "experienceLevel",
        "github",
        "bio"
    ]

    profile = {}

    for field in profile_fields:
        if field in data:
            value = data[field]

            if not isinstance(value, str):
                return jsonify({
                    "success": False,
                    "message": f"{field} must be text."
                }), 400

            profile[field] = value.strip()

    # Developer-specific fields
    skills = data.get("skills", [])

    if role == "Developer":
        if not isinstance(skills, list) or not all(
            isinstance(skill, str) for skill in skills
        ):
            return jsonify({
                "success": False,
                "message": "Skills must be a list of text values."
            }), 400
    else:
        skills = []

    experience_map = {
        "Beginner": 0,
        "Intermediate": 2,
        "Expert": 5
    }

    experience_level = profile.get("experienceLevel", "Beginner")

    if role == "Developer" and experience_level not in experience_map:
        return jsonify({
            "success": False,
            "message": "Experience level must be Beginner, Intermediate or Expert."
        }), 400

    portfolio_link = data.get("portfolio") or data.get("portfolioLink")

    if portfolio_link is not None and not isinstance(portfolio_link, str):
        return jsonify({
            "success": False,
            "message": "Portfolio link must be text."
        }), 400

    github = profile.get("github", "")

    if role == "Developer" and github:
        if len(github) > 500:
            return jsonify({
                "success": False,
                "message": "GitHub link is too long."
            }), 400

    user = User(
        id=str(uuid.uuid4()),
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        role=role,
        phone=phone,
        profile=profile,
        skills=skills,
        experience_years=experience_map.get(experience_level, 0),
        portfolio_link=portfolio_link
    )

    try:
        db.session.add(user)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Registration successful.",
            "user": user_response(user)
        }), 201

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Registration failed")

        return jsonify({
            "success": False,
            "message": "Registration could not be completed."
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "A valid JSON request body is required."
        }), 400

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "success": False,
            "message": "Email and password are required."
        }), 400

    email = email.strip().lower()

    user = db.session.scalar(
        db.select(User).filter_by(email=email)
    )

    if not user or not user.password_hash or not check_password_hash(
        user.password_hash, password
    ):
        return jsonify({
            "success": False,
            "message": "Invalid email or password."
        }), 401

    access_token = create_access_token(
        identity=user.id,
        additional_claims={"role": user.role}
    )

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "access_token": access_token,
        "user": user_response(user)
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_user():
    user_id = get_jwt_identity()

    user = db.session.get(User, user_id)

    if not user:
        return jsonify({
            "success": False,
            "message": "User not found."
        }), 404

    claims = get_jwt()

    return jsonify({
        "success": True,
        "user": user_response(user),
        "role": claims.get("role")
    }), 200
