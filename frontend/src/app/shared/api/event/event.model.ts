/** Mirrors the backend's EventType; the request sends the member name. */
export enum EventType {
  FIELD_TRIP = 'FIELD_TRIP',
  MEETING = 'MEETING',
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  [EventType.FIELD_TRIP]: 'Field Trip',
  [EventType.MEETING]: 'Meeting',
};

export interface FindEventResponse {
  club_name: string;
  /** ISO 8601 date-time. */
  start_time: string;
  /** ISO 8601 date-time. */
  end_time: string;
  event_type: string;
  description: string | null;
  location_id: number;
}

export interface CreateEventRequest {
  club_name: string;
  location_id: number;
  event_type: EventType;
  description: string | null;
  /** Local date-time, YYYY-MM-DDTHH:mm. */
  start_time: string;
  /** Local date-time, YYYY-MM-DDTHH:mm. */
  end_time: string;
}

/** The saved event, in the same shape the find endpoints return. */
export type CreateEventResponse = FindEventResponse;
