from datetime import datetime

from flask_sqlalchemy.session import Session
from sqlalchemy import select
from sqlalchemy.orm import scoped_session

from domain.TablesConstants import TablesConstants
from domain.EventType import EventType
from entity.EventEntity import EventEntity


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
        