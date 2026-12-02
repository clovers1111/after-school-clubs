from datetime import date

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from repository.ClubRepository import ClubRepository
from repository.MembershipRepository import MembershipRepository, NotAMemberError


class ValidationError(ValueError):
    pass


def parse_club_name(value) -> str:
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= 60:
        raise ValidationError("Club name must be between 1 and 60 characters.")
    return value.strip()


def parse_year(value: str) -> int:
    try:
        year = int(value)
        if not 1000 <= year <= 9999:
            raise ValueError
    except ValueError:
        raise ValidationError("Year must be a four-digit calendar year.")
    return year


def validate_student_id(value) -> int:
    # For JSON bodies, where the ID must already be an integer (not a string or boolean).
    if type(value) is not int or not 1 <= value <= 2147483647:
        raise ValidationError("Student ID must be a positive integer.")
    return value


def parse_student_id(value: str) -> int:
    # For query strings, where the ID arrives as text.
    try:
        student_id = int(value)
    except ValueError:
        student_id = None
    return validate_student_id(student_id)


def parse_membership_body() -> tuple[int, list[str]]:
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        raise ValidationError("Send a JSON object with the student ID and club names.")
    student_id = validate_student_id(body.get("student_id"))

    club_names = body.get("club_names")
    if not isinstance(club_names, list) or not club_names:
        raise ValidationError("Club names must be a non-empty list.")
    # Validate and trim each name, then drop duplicates while keeping the order.
    return student_id, list(dict.fromkeys(map(parse_club_name, club_names)))


def create_membership_controller_bp(membership_repository: MembershipRepository, club_repository: ClubRepository):
    bp = Blueprint("membership", __name__, url_prefix="/v1/memberships")

    @bp.errorhandler(ValidationError)
    def handle_validation_error(error):
        return jsonify(message=str(error)), 400

    @bp.get("/find")
    def find_memberships():
        club_name = parse_club_name(request.args.get("club_name", ""))
        year = parse_year(request.args.get("year", ""))
        return jsonify(membership_repository.find_members_by_club(club_name, year))

    @bp.get("/find-active")
    def find_active_memberships():
        student_id = parse_student_id(request.args.get("student_id", ""))
        memberships = membership_repository.find_active_memberships_by_student(student_id)
        return jsonify([membership.to_dict() for membership in memberships])

    @bp.post("/create")
    def create_memberships():
        student_id, club_names = parse_membership_body()

        # New memberships run from today to the end of the current calendar year.
        today = date.today()
        try:
            memberships = membership_repository.create_memberships(
                student_id, club_names, today, date(today.year, 12, 31))
        except SQLAlchemyError:
            # The transaction rolled back, so none of the requested clubs were saved.
            return jsonify(
                message="The following clubs failed to persist: " + ", ".join(club_names),
                club_names=club_names,
            ), 409

        return jsonify(club_names=[membership.club_name for membership in memberships]), 201

    @bp.post("/leave")
    def leave_memberships():
        student_id, club_names = parse_membership_body()

        try:
            left_club_names = membership_repository.leave_memberships(student_id, club_names)
        except (NotAMemberError, SQLAlchemyError):
            # The transaction rolled back, so none of the requested clubs were left.
            return jsonify(
                message="The following clubs failed to persist: " + ", ".join(club_names),
                club_names=club_names,
            ), 409

        return jsonify(club_names=left_club_names), 200

    @bp.get("/joinable")
    def find_joinable_clubs():
        student_id = parse_student_id(request.args.get("student_id", ""))
        memberships = membership_repository.find_active_memberships_by_student(student_id)
        joined_club_names = {membership.club_name for membership in memberships}
        clubs = [club for club in club_repository.find_all_clubs() if club.name not in joined_club_names]
        return jsonify([club.to_dict() for club in sorted(clubs, key=lambda club: club.name)])

    return bp
