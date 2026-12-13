

from dotenv import load_dotenv

load_dotenv(override=True)

from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text

from config import Config
from extensions import db, jwt, migrate

import models

from routes.auth import auth_bp
from routes.projects import projects_bp
from routes.dashboard import dashboard_bp
from routes.reviews import reviews_bp
from routes.notifications import notifications_bp
from routes.bids import bids_bp


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(
        app,
        origins=[
            "http://localhost:5175",
            "http://127.0.0.1:5175",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5177",
            "http://127.0.0.1:5174",
            "http://localhost:5174",
            "http://127.0.0.1:5176"
        ],
        supports_credentials=True
    )

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    app.register_blueprint(auth_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(reviews_bp)
    app.register_blueprint(bids_bp)
    app.register_blueprint(notifications_bp)

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "message": "SkillSyncAI backend is running"
        })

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


app = create_app()


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=app.config["DEBUG"]
    )
