from flask import Blueprint, jsonify, request

from repository.EventRepository import EventRepository


def create_event_controller_bp(event_repository: EventRepository):
    bp = Blueprint("event", __name__, url_prefix="/v1/events")

    @bp.get("/find")
    def find_events():
        year = request.args.get("year", "")
        club_name = request.args.get("club_name", "").strip()
        if year or club_name:
            if not 1 <= len(club_name) <= 60:
                return jsonify(message="Club name must be between 1 and 60 characters."), 400

            try:
                year_num = int(year)
                if not 1000 <= year_num <= 9999:
                    raise ValueError
            except ValueError:
                return jsonify(message="Year must be a four-digit calendar year."), 400

            events = event_repository.find_events_by_club_and_year(club_name, year_num)
        else:
            events = event_repository.find_all_events()

        return jsonify([event.to_dict() for event in events])

    @bp.get("/find-upcoming")
    def find_upcoming_events():
        try:
            student_id = int(request.args.get("student_id", ""))
            if not 1 <= student_id <= 2147483647:
                raise ValueError
        except ValueError:
            return jsonify(message="Student ID must be a positive integer."), 400

        events = event_repository.find_upcoming_events_by_student(student_id)
        return jsonify([event.to_dict() for event in events])

    return bp
