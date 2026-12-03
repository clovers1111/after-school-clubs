from flask import Flask, jsonify, request
from sqlalchemy import URL
from sqlalchemy.exc import IntegrityError, OperationalError
from flask_sqlalchemy import SQLAlchemy
from configuration.DatabaseConfig import DatabaseConfig
from controller import AdvisorController, ClubController, EventController, FacultyController, LocationController, MembershipController, PersonController, StudentController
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
LOCAL_CONFIG_ADDRESS = "http://localhost:4200"

def init_app(config: DatabaseConfig):
    app = Flask(__name__)

    @app.after_request
    def allow_angular_development_origin(response):
        response.vary.add("Origin")
        origin = request.headers.get("Origin")
        if origin == LOCAL_CONFIG_ADDRESS:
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

    @app.errorhandler(IntegrityError)
    @app.errorhandler(OperationalError)
    def handle_db_constraint_error(err):
        db.session.rollback()
        orig = getattr(err, "orig", None)
        args = getattr(orig, "args", ())

        if len(args) >= 2 and isinstance(args[1], str):
            mysql_code, mysql_msg = args[0], args[1]

            # 1644 = Custom trigger SIGNAL SQLSTATE '45000'
            if mysql_code == 1644:
                return jsonify(message=mysql_msg), 409

            # 3819 = CHECK constraint violated
            if mysql_code == 3819:
                if "chk_event_times" in mysql_msg:
                    return jsonify(message="The event must end after it starts."), 400
                if "chk_membership_dates" in mysql_msg or "chk_advisor_dates" in mysql_msg:
                    return jsonify(message="End date cannot be earlier than start date."), 400
                return jsonify(message="Invalid date or time range."), 400

            # 1062 = Duplicate primary/unique key
            if mysql_code == 1062:
                return jsonify(message="A record with those exact details already exists."), 409

        return jsonify(message="Database constraint violation."), 400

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
    app.register_blueprint(StudentController.create_student_controller_bp(student_repository))
    app.register_blueprint(FacultyController.create_faculty_controller_bp(faculty_repository))
    app.register_blueprint(AdvisorController.create_advisor_controller_bp(advisor_repository))
    app.register_blueprint(MembershipController.create_membership_controller_bp(membership_repository, club_repository))
    app.register_blueprint(EventController.create_event_controller_bp(event_repository))
    app.register_blueprint(LocationController.create_location_controller_bp(location_repository))
    app.register_blueprint(PersonController.create_person_controller_bp(person_repository))


    app.run(port=5050, debug=True)