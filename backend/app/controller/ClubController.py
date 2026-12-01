from flask import Blueprint, jsonify, request

from repository.ClubRepository import ClubAlreadyExistsError, ClubRepository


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

    @bp.post("/create")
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
