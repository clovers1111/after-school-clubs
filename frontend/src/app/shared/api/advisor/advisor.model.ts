export interface FindAdvisorResponse {
  faculty_id: number;
  club_name: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  start_date: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  end_date: string;
}

/** An advisor assignment for a club, joined with the faculty member's name. */
export interface FindClubAdvisorResponse {
  faculty_id: number;
  first_name: string;
  last_name: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  start_date: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  end_date: string;
}
