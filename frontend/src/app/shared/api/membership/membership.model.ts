export interface FindMembershipResponse {
  student_id: number;
  club_name: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  start_date: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  end_date: string;
}

/** A student's membership in a club, joined with the student's name and grade. */
export interface FindClubMemberResponse {
  student_id: number;
  first_name: string;
  last_name: string;
  grade: number;
  /** ISO 8601 date (YYYY-MM-DD). */
  start_date: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  end_date: string;
}
