from flask import Blueprint, jsonify, request

from repository.StudentRepository import StudentRepository


def create_student_controller_bp(student_repository: StudentRepository):
    bp = Blueprint("student", __name__, url_prefix="/v1/students")

    @bp.get("/find")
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
