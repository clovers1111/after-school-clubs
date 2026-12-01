from datetime import date

from flask_sqlalchemy.session import Session
from sqlalchemy import and_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from entity.AdvisorEntity import AdvisorEntity
from entity.ClubEntity import ClubEntity
from entity.FacultyEntity import FacultyEntity
from entity.PersonEntity import PersonEntity


class ClubAlreadyExistsError(ValueError):
    pass


class ClubRepository:

    table = TablesConstants.CLUB

    def __init__(self, session: scoped_session[Session]) -> None:
        # We want to run everything in a session to ensure that any db operations are
        # ran in a transaction and dealt with by the framework
        self.session = session

    def find_all_clubs(self):
        return list(self.session.scalars(select(ClubEntity)))

    def find_clubs_with_advisors(self, year: int):
        year_start = date(year, 1, 1)
        year_end = date(year, 12, 31)
        query = (
            select(
                ClubEntity.name,
                AdvisorEntity.faculty_id,
                PersonEntity.first_name,
                PersonEntity.last_name,
                AdvisorEntity.start_date,
                AdvisorEntity.end_date,
            )
            .outerjoin(AdvisorEntity, and_(
                AdvisorEntity.club_name == ClubEntity.name,
                AdvisorEntity.start_date <= year_end,
                AdvisorEntity.end_date >= year_start,
            ))
            .outerjoin(FacultyEntity, FacultyEntity.id == AdvisorEntity.faculty_id)
            .outerjoin(PersonEntity, PersonEntity.id == FacultyEntity.id)
            .order_by(ClubEntity.name, AdvisorEntity.start_date.desc(),
                      AdvisorEntity.end_date.desc(), AdvisorEntity.faculty_id)
        )
        clubs = {}
        for name, faculty_id, first_name, last_name, start_date, end_date in self.session.execute(query):
            club = clubs.setdefault(name, {"name": name, "advisor": None, "advisors": []})
            if faculty_id is None:
                continue

            advisor = {"faculty_id": faculty_id, "first_name": first_name, "last_name": last_name}
            if club["advisor"] is None:
                club["advisor"] = advisor
            club["advisors"].append({
                **advisor,
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
            })
        return list(clubs.values())

    def create_club(self, name: str):
        club = ClubEntity(name=name)
        try:
            with self.session.begin():
                self.session.add(club)
        except IntegrityError as error:
            if self.session.get(ClubEntity, name) is not None:
                raise ClubAlreadyExistsError(f'Club "{name}" already exists.') from error
            raise
        return club

    # find clubs by student

    # find clubs by advisor
