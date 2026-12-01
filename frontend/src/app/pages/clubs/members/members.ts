import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AdvisorApi, errorMessage, MembershipApi } from '../../../shared/api';
import type { FindClubAdvisorResponse, FindClubMemberResponse } from '../../../shared/api';
import { SelectableTable, StatusMessage } from '../../../shared/ui';
import type { TableColumn } from '../../../shared/ui';

@Component({
  imports: [SelectableTable, StatusMessage],
  selector: 'app-members',
  styleUrl: './members.css',
  templateUrl: './members.html',
})
export class Members {
  private readonly advisorApi = inject(AdvisorApi);
  private readonly membershipApi = inject(MembershipApi);

  readonly clubName = input.required<string>();
  readonly year = input.required<number>();

  protected readonly advisorColumns: TableColumn<FindClubAdvisorResponse>[] = [
    { key: 'first_name', header: 'First Name' },
    { key: 'last_name', header: 'Last Name' },
    { key: 'start_date', header: 'Start Date' },
    { key: 'end_date', header: 'End Date' },
  ];

  protected readonly studentColumns: TableColumn<FindClubMemberResponse>[] = [
    { key: 'student_id', header: 'ID' },
    { key: 'first_name', header: 'First Name' },
    { key: 'last_name', header: 'Last Name' },
    { key: 'grade', header: 'Grade' },
    { key: 'start_date', header: 'Start Date' },
    { key: 'end_date', header: 'End Date' },
  ];

  // Re-fetch whenever the club or year changes; an in-flight request for the previous selection is cancelled.
  protected readonly advisors = rxResource({
    params: () => ({ clubName: this.clubName(), year: this.year() }),
    stream: ({ params }) => this.advisorApi.findByClub(params.clubName, params.year),
    defaultValue: [],
  });

  protected readonly students = rxResource({
    params: () => ({ clubName: this.clubName(), year: this.year() }),
    stream: ({ params }) => this.membershipApi.findByClub(params.clubName, params.year),
    defaultValue: [],
  });

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
