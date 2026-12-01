from flask import Blueprint, jsonify

from repository.FacultyRepository import FacultyRepository


def create_faculty_controller_bp(faculty_repository: FacultyRepository):
    bp = Blueprint("faculty", __name__, url_prefix="/v1/faculty")

    @bp.get("")
    def find_faculty():
        return jsonify([member.to_dict() for member in faculty_repository.find_all_faculty()])

    return bp
