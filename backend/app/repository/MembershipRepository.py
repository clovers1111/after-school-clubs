from datetime import date

from flask_sqlalchemy.session import Session
from sqlalchemy import select
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from entity.MembershipEntity import MembershipEntity
from entity.PersonEntity import PersonEntity
from entity.StudentEntity import StudentEntity


class MembershipRepository:

    table = TablesConstants.MEMBERSHIP

    def __init__(self, session: scoped_session[Session]) -> None:
        # We want to run everything in a session to ensure that any db operations are
        # ran in a transaction and dealt with by the framework
        self.session = session

    def find_all_memberships(self):
        return list(self.session.scalars(select(MembershipEntity)))

    def find_members_by_club(self, club_name: str, year: int):
        year_start = date(year, 1, 1)
        year_end = date(year, 12, 31)
        query = (
            select(
                MembershipEntity.student_id,
                PersonEntity.first_name,
                PersonEntity.last_name,
                StudentEntity.grade,
                MembershipEntity.start_date,
                MembershipEntity.end_date,
            )
            .join(StudentEntity, StudentEntity.id == MembershipEntity.student_id)
            .join(PersonEntity, PersonEntity.id == StudentEntity.id)
            .where(
                MembershipEntity.club_name == club_name,
                MembershipEntity.start_date <= year_end,
                MembershipEntity.end_date >= year_start,
            )
            .order_by(MembershipEntity.start_date.desc(), PersonEntity.last_name, PersonEntity.first_name)
        )
        return [
            {
                "student_id": student_id,
                "first_name": first_name,
                "last_name": last_name,
                "grade": grade,
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
            }
            for student_id, first_name, last_name, grade, start_date, end_date in self.session.execute(query)
        ]
