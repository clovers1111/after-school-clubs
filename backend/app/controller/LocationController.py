from flask import Blueprint, jsonify

from repository.LocationRepository import LocationRepository


def create_location_controller_bp(location_repository: LocationRepository):
    bp = Blueprint("location", __name__, url_prefix="/v1/locations")

    @bp.get("/find")
    def find_locations():
        # An empty roomNum is the "no room" value; report it as null. Until a trigger prevents it, a location
        # can have both a no-room record and records with room numbers, so each record is mapped on its own.
        return jsonify([
            {
                "id": location.id,
                "location": location.location,
                "room_number": location.room_number.strip() or None,
            }
            for location in location_repository.find_all_locations()
        ])

    return bp
