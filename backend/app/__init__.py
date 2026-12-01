from flask import Flask, request
from sqlalchemy import URL
from flask_sqlalchemy import SQLAlchemy
from configuration.DatabaseConfig import DatabaseConfig
from controller import ClubController
from entity.BaseEntity import BaseEntity

from repository.AdvisorRepository import AdvisorRepository
from repository.ClubRepository import ClubRepository
from repository.EventRepository import EventRepository
from repository.FacultyRepository import FacultyRepository
from repository.LocationRepository import LocationRepository
from repository.MembershipRepository import MembershipRepository
from repository.PersonRepository import PersonRepository
from repository.StudentRepository import StudentRepository

db = SQLAlchemy(model_class=BaseEntity)

URI_CONFIG_KEY = "SQLALCHEMY_DATABASE_URI"
ENGINE_CONFIG_KEY = "SQLALCHEMY_ENGINE_OPTIONS"


def init_app(config: DatabaseConfig):
    app = Flask(__name__)

    @app.after_request
    def allow_angular_development_origin(response):
        if request.path.startswith("/v1/"):
            response.vary.add("Origin")
            origin = request.headers.get("Origin")
            if origin == "http://localhost:4200":
                response.headers["Access-Control-Allow-Origin"] = origin
                if request.method == "OPTIONS":
                    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
                    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    # add config
    url = URL.create(
        drivername=config.driver,
        username=config.user,
        password=config.password,
        host=config.host,
        port=config.port,
        database=config.database_name,
    )
    app.config[URI_CONFIG_KEY] = url
    app.config[ENGINE_CONFIG_KEY] = {"pool_pre_ping": True}
    db.init_app(app)

    # Create the repository and pass the scoped session maker;
    # early implementation - might mess around with importing modules
    # to automate construction later
    club_repository = ClubRepository(db.session)
    event_repository = EventRepository(db.session)
    location_repository = LocationRepository(db.session)
    advisor_repository = AdvisorRepository(db.session)
    faculty_repository = FacultyRepository(db.session)
    membership_repository = MembershipRepository(db.session)
    person_repository = PersonRepository(db.session)
    student_repository = StudentRepository(db.session)


    app.register_blueprint(ClubController.create_club_controller_bp(club_repository))
    app.register_blueprint(ClubController.create_student_controller_bp(student_repository))
    app.register_blueprint(ClubController.create_faculty_controller_bp(faculty_repository))
    app.register_blueprint(ClubController.create_advisor_controller_bp(advisor_repository))


    app.run(host="127.0.0.1", port=5050, debug=True)
