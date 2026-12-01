export interface Club {
  name: string;
  advisors?: {
    faculty_id: number;
    first_name: string;
    last_name: string;
    start_date: string;
    end_date: string;
  }[];
}
