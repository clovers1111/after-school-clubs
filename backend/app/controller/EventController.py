from datetime import datetime

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError, OperationalError

from domain.EventType import EventType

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

    @bp.post("/create")
    def create_event():
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            return jsonify(message="Send a JSON object with the event details."), 400

        club_name = body.get("club_name")
        if not isinstance(club_name, str) or not 1 <= len(club_name.strip()) <= 60:
            return jsonify(message="Club name must be between 1 and 60 characters."), 400

        location_id = body.get("location_id")
        if type(location_id) is not int or not 1 <= location_id <= 2147483647:
            return jsonify(message="Location ID must be a positive integer."), 400

        event_type_name = body.get("event_type")
        if event_type_name not in EventType.__members__:
            return jsonify(message="Event type must be one of: " + ", ".join(EventType.__members__) + "."), 400

        description = body.get("description")
        if description is not None and not isinstance(description, str):
            return jsonify(message="Description must be text or null."), 400
        description = (description or "").strip() or None
        if description is not None and len(description) > 50:
            return jsonify(message="Description must be at most 50 characters."), 400

        try:
            start_time = datetime.strptime(body.get("start_time"), "%Y-%m-%dT%H:%M")
            end_time = datetime.strptime(body.get("end_time"), "%Y-%m-%dT%H:%M")
        except (TypeError, ValueError):
            return jsonify(message="Start and end times must use YYYY-MM-DDTHH:MM."), 400
        if end_time <= start_time:
            return jsonify(message="The event must end after it starts."), 400

        try:
            event = event_repository.create_event(club_name.strip(), location_id, start_time, end_time,
                                                  EventType[event_type_name], description)
        except LookupError as error:
            return jsonify(message=str(error)), 404
        except IntegrityError as error:
            args = getattr(error.orig, "args", ())
            if len(args) > 0 and args[0] == 3819:
                return jsonify(message="The event must end after it starts."), 400
            return jsonify(message="This club already has an event starting at that time."), 409
        except OperationalError as error:
            # The overlap triggers SIGNAL a message; pass it on when there is one.
            args = getattr(error.orig, "args", ())
            message = args[1] if len(args) > 1 and isinstance(args[1], str) else "The event could not be saved."
            return jsonify(message=message), 409
        return jsonify(event.to_dict()), 201

    return bp
