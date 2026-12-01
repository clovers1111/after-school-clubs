from datetime import date

from flask import Blueprint, jsonify, request

from repository.AdvisorRepository import AdvisorOverlapError, AdvisorRepository
from repository.ClubRepository import ClubAlreadyExistsError, ClubRepository
from repository.FacultyRepository import FacultyRepository
from repository.StudentRepository import StudentRepository


def create_club_controller_bp(club_repository: ClubRepository):
    bp = Blueprint("club", __name__, url_prefix="/v1/clubs")

    @bp.get("", strict_slashes=False)
    def find_clubs():
        year_arg = request.args.get("year")
        if year_arg is None:
            return jsonify([club.to_dict() for club in club_repository.find_all_clubs()])

        try:
            year = int(year_arg)
            if not 1000 <= year <= 9999:
                raise ValueError
        except ValueError:
            return jsonify(message="Year must be a four-digit calendar year."), 400

        return jsonify(club_repository.find_clubs_with_advisors(year))

    @bp.post("")
    def create_club():
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            return jsonify(message="Send a JSON object with the club name."), 400

        name = body.get("name")
        if not isinstance(name, str) or not 1 <= len(name.strip()) <= 60:
            return jsonify(message="Club name must be between 1 and 60 characters."), 400

        try:
            club = club_repository.create_club(name.strip())
        except ClubAlreadyExistsError as error:
            return jsonify(message=str(error)), 409
        return jsonify(club.to_dict()), 201

    return bp


def create_student_controller_bp(student_repository: StudentRepository):
    bp = Blueprint("student", __name__, url_prefix="/v1/students")

    @bp.get("")
    def find_students():
        last_name = request.args.get("last_name")
        if last_name is None:
            students = student_repository.find_all_students()
        elif last_name.strip():
            students = student_repository.find_students_by_last_name(last_name.strip())
        else:
            return jsonify(message="Last name cannot be blank."), 400
        return jsonify([student.to_dict() for student in students])

    return bp


def create_faculty_controller_bp(faculty_repository: FacultyRepository):
    bp = Blueprint("faculty", __name__, url_prefix="/v1/faculty")

    @bp.get("")
    def find_faculty():
        return jsonify([member.to_dict() for member in faculty_repository.find_all_faculty()])

    return bp


def create_advisor_controller_bp(advisor_repository: AdvisorRepository):
    bp = Blueprint("advisor", __name__, url_prefix="/v1/advisors")

    @bp.post("")
    def create_advisor():
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            return jsonify(message="Send a JSON object with the advisor assignment."), 400

        faculty_id = body.get("faculty_id")
        if type(faculty_id) is not int or not 1 <= faculty_id <= 2147483647:
            return jsonify(message="Faculty ID must be a positive integer."), 400

        club_name = body.get("club_name")
        if not isinstance(club_name, str) or not 1 <= len(club_name.strip()) <= 60:
            return jsonify(message="Club name must be between 1 and 60 characters."), 400

        try:
            start_date = date.fromisoformat(body.get("start_date"))
            end_date = date.fromisoformat(body.get("end_date"))
            if start_date.isoformat() != body["start_date"] or end_date.isoformat() != body["end_date"]:
                raise ValueError
        except (TypeError, ValueError):
            return jsonify(message="Start and end dates must use YYYY-MM-DD."), 400

        if start_date > end_date or start_date.year != end_date.year or start_date.year < 1000:
            return jsonify(message="Use an ordered date range within one calendar year."), 400

        try:
            advisor = advisor_repository.create_advisor(faculty_id, club_name.strip(), start_date, end_date)
        except LookupError as error:
            return jsonify(message=str(error)), 404
        except AdvisorOverlapError as error:
            return jsonify(message=str(error)), 409
        return jsonify(advisor.to_dict()), 201

    return bp
