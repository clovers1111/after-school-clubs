export interface FindEventResponse {
  club_name: string;
  /** ISO 8601 date-time. */
  start_time: string;
  /** ISO 8601 date-time. */
  end_time: string;
  event_type: string;
  description: string;
  location_id: number;
}
