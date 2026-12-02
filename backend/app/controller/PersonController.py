from flask import Blueprint, jsonify

from repository.PersonRepository import PersonRepository


def create_person_controller_bp(person_repository: PersonRepository):
    bp = Blueprint("person", __name__, url_prefix="/v1/people")

    @bp.get("/find")
    def find_people():
        # Only what the frontend needs to show names; addresses stay out of the response.
        return jsonify([
            {"id": person.id, "first_name": person.first_name, "last_name": person.last_name}
            for person in person_repository.find_all_persons()
        ])

    return bp
