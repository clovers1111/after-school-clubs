from datetime import date, datetime

from flask_sqlalchemy.session import Session
from sqlalchemy import or_, select
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from domain.EventType import EventType
from entity.EventEntity import EventEntity
from entity.MembershipEntity import MembershipEntity


class EventRepository:

    table = TablesConstants.EVENT

    def __init__(self, session: scoped_session[Session]) -> None:
        # We want to run everything in a session to ensure that any db operations are
        # ran in a transaction and dealt with by the framework
        self.session = session

    def find_all_events(self):
        return list(self.session.scalars(select(EventEntity).order_by(EventEntity.start_time)))

    def find_events_by_club_and_year(self, club_name: str, year: int):
        # Events that start within the calendar year.
        query = (
            select(EventEntity)
            .where(
                EventEntity.club_name == club_name,
                EventEntity.start_time >= datetime(year, 1, 1),
                EventEntity.start_time < datetime(year + 1, 1, 1),
            )
            .order_by(EventEntity.start_time)
        )
        return list(self.session.scalars(query))

    def find_upcoming_events_by_student(self, student_id: int):
        # Clubs the student is actively in today: a membership with no end date, or one that hasn't passed yet.
        active_club_names = select(MembershipEntity.club_name).where(
            MembershipEntity.student_id == student_id,
            or_(MembershipEntity.end_date.is_(None), MembershipEntity.end_date > date.today()),
        )
        # Events for those clubs that haven't started yet.
        query = (
            select(EventEntity)
            .where(EventEntity.club_name.in_(active_club_names), EventEntity.start_time >= datetime.now())
            .order_by(EventEntity.start_time, EventEntity.club_name)
        )
        return list(self.session.scalars(query))

    def create_event(self, 
                     club_name: str, 
                     location: int, 
                     start: datetime, 
                     end: datetime, 
                     event_type: EventType,
                     description: str):
        # starttime cannot exceed endtime
        # event_type
        
        
        event: EventEntity = EventEntity()
        