from datetime import date, timedelta

from flask_sqlalchemy.session import Session
from sqlalchemy import or_, select
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from entity.MembershipEntity import MembershipEntity
from entity.PersonEntity import PersonEntity
from entity.StudentEntity import StudentEntity


class NotAMemberError(LookupError):
    pass


class MembershipRepository:

    table = TablesConstants.MEMBERSHIP

    def __init__(self, session: scoped_session[Session]) -> None:
        # We want to run everything in a session to ensure that any db operations are
        # ran in a transaction and dealt with by the framework
        self.session = session

    def find_all_memberships(self):
        return list(self.session.scalars(select(MembershipEntity)))

    def find_active_memberships_by_student(self, student_id: int):
        # Memberships still active today: no end date, or one that hasn't passed yet.
        query = (
            select(MembershipEntity)
            .where(
                MembershipEntity.student_id == student_id,
                or_(MembershipEntity.end_date.is_(None), MembershipEntity.end_date > date.today()),
            )
            .order_by(MembershipEntity.start_date.desc(), MembershipEntity.club_name)
        )
        return list(self.session.scalars(query))

    def create_memberships(self, student_id: int, club_names: list[str], start_date: date, end_date: date):
        # One transaction for the whole selection: every membership is saved, or none are.
        memberships = [
            MembershipEntity(student_id=student_id, club_name=club_name,
                             start_date=start_date, end_date=end_date)
            for club_name in club_names
        ]
        with self.session.begin():
            self.session.add_all(memberships)
        return memberships

    def leave_memberships(self, student_id: int, club_names: list[str]):
        # One transaction for the whole selection: every club is left, or none are.
        today = date.today()
        # This is kind of a stupid way to do this, but this isn't a production application
        # so we're just going to keep it like this. Ideally, we make the datetime granular to
        # the second so someone can leave and join on the same day.
        yesterday = today - timedelta(days=1)
        with self.session.begin():
            for club_name in club_names:
                active = list(self.session.scalars(
                    select(MembershipEntity).where(
                        MembershipEntity.student_id == student_id,
                        MembershipEntity.club_name == club_name,
                        or_(MembershipEntity.end_date.is_(None), MembershipEntity.end_date > today),
                    )
                ))
                if not active:
                    raise NotAMemberError(f'Student {student_id} has no active membership in "{club_name}".')
                for membership in active:
                    # Keep history by ending the membership yesterday; one that started today or later
                    # can't end before it starts (chk_membership_dates), so it's removed instead.
                    if membership.start_date <= yesterday:
                        membership.end_date = yesterday
                    else:
                        self.session.delete(membership)
        return club_names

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
