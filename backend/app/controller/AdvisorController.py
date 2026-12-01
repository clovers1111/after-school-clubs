from datetime import date

from flask import Blueprint, jsonify, request

from repository.AdvisorRepository import AdvisorOverlapError, AdvisorRepository


def create_advisor_controller_bp(advisor_repository: AdvisorRepository):
    bp = Blueprint("advisor", __name__, url_prefix="/v1/advisors")

    @bp.get("/find")
    def find_advisors():
        club_name = request.args.get("club_name", "").strip()
        if not 1 <= len(club_name) <= 60:
            return jsonify(message="Club name must be between 1 and 60 characters."), 400

        try:
            year = int(request.args.get("year", ""))
            if not 1000 <= year <= 9999:
                raise ValueError
        except ValueError:
            return jsonify(message="Year must be a four-digit calendar year."), 400

        return jsonify(advisor_repository.find_advisors_by_club(club_name, year))

    @bp.post("/create")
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
