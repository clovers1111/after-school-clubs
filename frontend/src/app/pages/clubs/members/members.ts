import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, map } from 'rxjs';
import { AdvisorApi, errorMessage, FacultyApi, MembershipApi, PersonApi } from '../../../shared/api';
import type { FindClubAdvisorResponse, FindClubMemberResponse } from '../../../shared/api';
import { RequestForm, SelectableTable, StatusMessage } from '../../../shared/ui';
import type { RequestField, RequestFieldOption, StatusKind, TableColumn } from '../../../shared/ui';

@Component({
  imports: [RequestForm, SelectableTable, StatusMessage],
  selector: 'app-members',
  styleUrl: './members.css',
  templateUrl: './members.html',
})
export class Members {
  private readonly advisorApi = inject(AdvisorApi);
  private readonly membershipApi = inject(MembershipApi);
  private readonly facultyApi = inject(FacultyApi);
  private readonly personApi = inject(PersonApi);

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

  /** The club has no advisor for the year, so the table is replaced by the add-advisor form. */
  protected readonly needsAdvisor = computed(
    () => !this.advisors.isLoading() && !this.advisors.error() && this.advisors.value().length === 0,
  );

  // Faculty to choose from, labelled with their names; fetched only while the add-advisor form is showing.
  protected readonly faculty = rxResource<RequestFieldOption[], true | undefined>({
    params: () => (this.needsAdvisor() ? true : undefined),
    stream: () =>
      forkJoin({ faculty: this.facultyApi.findAll(), people: this.personApi.findAll() }).pipe(
        map(({ faculty, people }) => {
          const names = new Map(people.map((p) => [p.id, `${p.first_name} ${p.last_name}`]));
          return faculty.map((member) => ({
            value: String(member.id),
            label: names.get(member.id) ?? `Faculty #${member.id}`,
          }));
        }),
      ),
    defaultValue: [],
  });

  protected readonly advisorFields = computed<RequestField[]>(() => {
    const options = this.faculty.error() ? [] : this.faculty.value();
    return [
      {
        key: 'facultyId',
        label: 'Advisor',
        type: 'select',
        placeholder: this.faculty.isLoading() ? 'Loading advisors…' : 'Select an advisor',
        options,
        required: true,
      },
    ];
  });

  protected readonly addingAdvisor = signal(false);
  // A result message belongs to one club and year, so it's cleared when either changes.
  protected readonly advisorStatus = linkedSignal<{ clubName: string; year: number }, { kind: StatusKind; message: string } | null>({
    source: () => ({ clubName: this.clubName(), year: this.year() }),
    computation: () => null,
  });

  protected onAddAdvisor(value: Record<string, string>): void {
    if (this.addingAdvisor()) {
      return;
    }
    const facultyId = Number(value['facultyId']);
    const year = this.year();
    this.addingAdvisor.set(true);
    this.advisorStatus.set(null);

    this.advisorApi
      .create({ faculty_id: facultyId, club_name: this.clubName(), start_date: `${year}-01-01`, end_date: `${year}-12-31` })
      .pipe(
        // Whatever happened, refetch so the table (or the form) reflects the saved state.
        finalize(() => {
          this.addingAdvisor.set(false);
          this.advisors.reload();
        }),
      )
      .subscribe({
        next: () => {
          const name = this.faculty.value().find((o) => o.value === String(facultyId))?.label ?? `Faculty #${facultyId}`;
          this.advisorStatus.set({ kind: 'success', message: `Added advisor ${name} for ${year}.` });
        },
        error: (error: unknown) =>
          this.advisorStatus.set({ kind: 'error', message: `Could not add the advisor: ${errorMessage(error)}` }),
      });
  }

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
