
from datetime import datetime, timezone

from sqlalchemy import CheckConstraint

from extensions import db


def utc_now():
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(
        db.String(255),
        unique=True,
        nullable=False,
        index=True
    )
    password_hash = db.Column(db.String(255), nullable=True)
    role = db.Column(db.String(20), nullable=False)

    # Common registration details
    phone = db.Column(db.String(20), nullable=True)

    # Additional Client and Developer registration details
    profile = db.Column(db.JSON, nullable=False, default=dict)

    # Developer details
    skills = db.Column(db.JSON, nullable=False, default=list)
    experience_years = db.Column(db.Integer, nullable=False, default=0)
    rating = db.Column(db.Float, nullable=False, default=0)
    portfolio_link = db.Column(db.String(500))

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )

    # Relationships
    client_projects = db.relationship(
        "Project",
        foreign_keys="Project.client_id",
        back_populates="client"
    )

    bids = db.relationship(
        "Bid",
        back_populates="developer"
    )

    reviews_written = db.relationship(
        "Review",
        foreign_keys="Review.client_id",
        back_populates="client"
    )

    reviews_received = db.relationship(
        "Review",
        foreign_keys="Review.developer_id",
        back_populates="developer"
    )


class Project(db.Model):
    __tablename__ = "projects"

    id = db.Column(db.String(50), primary_key=True)

    client_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    tech_stack = db.Column(db.JSON, nullable=False, default=list)

    budget_min = db.Column(db.Float, nullable=False)
    budget_max = db.Column(db.Float, nullable=False)

    bidding_deadline = db.Column(
        db.DateTime(timezone=True)
    )

    status = db.Column(
        db.String(30),
        nullable=False,
        default="Open"
    )

    eligibility = db.Column(
        db.JSON,
        nullable=False,
        default=dict
    )

    stability_score = db.Column(db.Float, default=0)
    stability_label = db.Column(db.String(80))

    awarded_developer_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )

    # Relationships
    client = db.relationship(
        "User",
        foreign_keys=[client_id],
        back_populates="client_projects"
    )

    awarded_developer = db.relationship(
        "User",
        foreign_keys=[awarded_developer_id]
    )

    bids = db.relationship(
        "Bid",
        back_populates="project"
    )

    review = db.relationship(
        "Review",
        back_populates="project",
        uselist=False
    )


class Bid(db.Model):
    __tablename__ = "bids"

    id = db.Column(db.String(50), primary_key=True)

    project_id = db.Column(
        db.String(50),
        db.ForeignKey("projects.id"),
        nullable=False
    )

    developer_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    amount = db.Column(db.Float, nullable=False)
    proposal_text = db.Column(db.Text, nullable=False)
    relevance_score = db.Column(db.Float, default=0)

    status = db.Column(
        db.String(30),
        nullable=False,
        default="Pending"
    )

    submitted_at = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )

    portfolio_links = db.Column(
        db.JSON,
        nullable=False,
        default=list
    )

    # Relationships
    project = db.relationship(
        "Project",
        back_populates="bids"
    )

    developer = db.relationship(
        "User",
        back_populates="bids"
    )


class Recommendation(db.Model):
    __tablename__ = "recommendations"

    id = db.Column(db.String(50), primary_key=True)

    project_id = db.Column(
        db.String(50),
        db.ForeignKey("projects.id"),
        nullable=False
    )

    developer_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    rank = db.Column(db.Integer, nullable=False)
    match_score = db.Column(db.Float, nullable=False)
    reasoning = db.Column(db.Text)

    skills_score = db.Column(db.Float, default=0)
    experience_score = db.Column(db.Float, default=0)
    portfolio_score = db.Column(db.Float, default=0)
    proposal_score = db.Column(db.Float, default=0)


class Message(db.Model):
    __tablename__ = "messages"

    id = db.Column(db.String(50), primary_key=True)

    project_id = db.Column(
        db.String(50),
        db.ForeignKey("projects.id"),
        nullable=False
    )

    sender_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    receiver_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    content = db.Column(db.Text, nullable=False)

    timestamp = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )

    # Relationships
    sender = db.relationship(
        "User",
        foreign_keys=[sender_id]
    )

    receiver = db.relationship(
        "User",
        foreign_keys=[receiver_id]
    )


class Activity(db.Model):
    __tablename__ = "activities"

    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.Text, nullable=False)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )


class Review(db.Model):
    __tablename__ = "reviews"

    __table_args__ = (
        CheckConstraint(
            "rating >= 1 AND rating <= 5",
            name="check_review_rating"
        ),
    )

    id = db.Column(db.String(50), primary_key=True)

    project_id = db.Column(
        db.String(50),
        db.ForeignKey("projects.id"),
        nullable=False,
        unique=True
    )

    client_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    developer_id = db.Column(
        db.String(50),
        db.ForeignKey("users.id"),
        nullable=False
    )

    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text, nullable=False)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=utc_now
    )

    # Relationships
    project = db.relationship(
        "Project",
        back_populates="review"
    )

    client = db.relationship(
        "User",
        foreign_keys=[client_id],
        back_populates="reviews_written"
    )

    developer = db.relationship(
        "User",
        foreign_keys=[developer_id],
        back_populates="reviews_received"
    )
