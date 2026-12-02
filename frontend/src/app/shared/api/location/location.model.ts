export interface FindLocationResponse {
  id: number;
  location: string;
  /** Null when the location has no room (stored as an empty roomNum). */
  room_number: string | null;
}
