
from dotenv import load_dotenv

# Load environment variables before importing Config
load_dotenv(override=True)

from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text

from config import Config
from extensions import db, jwt, migrate

# Import database models
import models

# Import application routes
from routes.auth import auth_bp
from routes.projects import projects_bp
from routes.dashboard import dashboard_bp
from routes.reviews import reviews_bp


def create_app():
    app = Flask(__name__)

    # Load application configuration
    app.config.from_object(Config)

    # Allow requests from the React development server
    CORS(
        app,
       origins=[
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "http://localhost:5177",
    "http://127.0.0.1:5174",
    "http://localhost:5174",
    "http://127.0.0.1:5176"
],
        supports_credentials=True
    )

    # Initialize database, JWT, and migrations
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    # Register application blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(reviews_bp)

    # Backend health check
    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "message": "SkillSyncAI backend is running"
        })

    # Database health check
    @app.get("/api/db-health")
    def db_health():
        try:
            db.session.execute(text("SELECT 1"))

            return jsonify({
                "status": "ok",
                "database": "connected"
            })

        except Exception:
            db.session.rollback()
            app.logger.exception("Database connection check failed")

            return jsonify({
                "status": "error",
                "database": "unavailable"
            }), 503

    return app


# Create Flask application
app = create_app()


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=app.config["DEBUG"]
    )
