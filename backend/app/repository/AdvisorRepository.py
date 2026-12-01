from datetime import date

from flask_sqlalchemy.session import Session
from sqlalchemy import select
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from entity.AdvisorEntity import AdvisorEntity
from entity.ClubEntity import ClubEntity
from entity.FacultyEntity import FacultyEntity
from entity.PersonEntity import PersonEntity


class AdvisorOverlapError(ValueError):
    pass


class AdvisorRepository:

    table = TablesConstants.ADVISOR

    def __init__(self, session: scoped_session[Session]) -> None:
        # We want to run everything in a session to ensure that any db operations are
        # ran in a transaction and dealt with by the framework
        self.session = session

    def find_all_advisors(self):
        return list(self.session.scalars(select(AdvisorEntity)))

    def find_advisors_by_club(self, club_name: str, year: int):
        year_start = date(year, 1, 1)
        year_end = date(year, 12, 31)
        query = (
            select(
                AdvisorEntity.faculty_id,
                PersonEntity.first_name,
                PersonEntity.last_name,
                AdvisorEntity.start_date,
                AdvisorEntity.end_date,
            )
            .join(PersonEntity, PersonEntity.id == AdvisorEntity.faculty_id)
            .where(
                AdvisorEntity.club_name == club_name,
                AdvisorEntity.start_date <= year_end,
                AdvisorEntity.end_date >= year_start,
            )
            .order_by(AdvisorEntity.start_date.desc(), PersonEntity.last_name, PersonEntity.first_name)
        )
        return [
            {
                "faculty_id": faculty_id,
                "first_name": first_name,
                "last_name": last_name,
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
            }
            for faculty_id, first_name, last_name, start_date, end_date in self.session.execute(query)
        ]

    def create_advisor(self, faculty_id: int, club_name: str, start_date: date, end_date: date):
        with self.session.begin():
            # Serialize writes for this club before reading its existing assignments.
            club = self.session.get(ClubEntity, club_name, with_for_update=True)
            if club is None:
                raise LookupError(f'Club "{club_name}" was not found.')
            if self.session.get(FacultyEntity, faculty_id) is None:
                raise LookupError(f"Faculty member {faculty_id} was not found.")

            existing = select(AdvisorEntity.faculty_id).where(
                AdvisorEntity.club_name == club.name,
                AdvisorEntity.start_date <= end_date,
                AdvisorEntity.end_date >= start_date,
            ).limit(1)
            if self.session.scalar(existing) is not None:
                raise AdvisorOverlapError(f'Club "{club.name}" already has an advisor during those dates.')

            advisor = AdvisorEntity(faculty_id=faculty_id, club_name=club.name,
                                    start_date=start_date, end_date=end_date)
            self.session.add(advisor)
        return advisor
