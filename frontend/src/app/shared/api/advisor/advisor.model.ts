export interface Advisor {
  faculty_id: number;
  club_name: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  start_date: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  end_date: string;
}
