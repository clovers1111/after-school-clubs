import type { FindClubAdvisorResponse } from '../advisor/advisor.model';

export interface FindClubResponse {
  name: string;
}

/** A club returned by the year search, with its advisors for that year. */
export interface FindClubByYearResponse extends FindClubResponse {
  advisors: FindClubAdvisorResponse[];
}
