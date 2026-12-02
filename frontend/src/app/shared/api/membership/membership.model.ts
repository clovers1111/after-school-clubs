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

export interface CreateMembershipsRequest {
  student_id: number;
  club_names: string[];
}

/** Clubs that were saved; on failure the error body has the same shape plus a `message`. */
export interface CreateMembershipsResponse {
  club_names: string[];
}

export interface LeaveMembershipsRequest {
  student_id: number;
  club_names: string[];
}

/** Clubs that were left; on failure the error body has the same shape plus a `message`. */
export interface LeaveMembershipsResponse {
  club_names: string[];
}
