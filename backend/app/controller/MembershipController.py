from flask import Blueprint, jsonify, request

from repository.MembershipRepository import MembershipRepository


def create_membership_controller_bp(membership_repository: MembershipRepository):
    bp = Blueprint("membership", __name__, url_prefix="/v1/memberships")

    @bp.get("/find")
    def find_memberships():
        club_name = request.args.get("club_name", "").strip()
        if not 1 <= len(club_name) <= 60:
            return jsonify(message="Club name must be between 1 and 60 characters."), 400

        try:
            year = int(request.args.get("year", ""))
            if not 1000 <= year <= 9999:
                raise ValueError
        except ValueError:
            return jsonify(message="Year must be a four-digit calendar year."), 400

        return jsonify(membership_repository.find_members_by_club(club_name, year))

    return bp
