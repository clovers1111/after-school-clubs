import { inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, finalize, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { AdvisorApi, ClubApi, errorMessage, FacultyApi, PersonApi } from '../../shared/api';
import type { RequestFieldOption } from '../../shared/ui';

export interface NewClubRequest {
  clubName: string;
  /** Optional: a club can be created without an advisor and get one later from its Members tab. */
  facultyId: number | null;
}

export interface SubmitStatus {
  kind: 'success' | 'error';
  message: string;
}

@Injectable()
export class AddClubFacade {
  private readonly clubApi = inject(ClubApi);
  private readonly advisorApi = inject(AdvisorApi);
  private readonly facultyApi = inject(FacultyApi);
  private readonly personApi = inject(PersonApi);

  private readonly _advisorOptions = signal<readonly RequestFieldOption[]>([]);
  private readonly _submitting = signal(false);
  private readonly _status = signal<SubmitStatus | null>(null);

  readonly advisorOptions = this._advisorOptions.asReadonly();
  readonly submitting = this._submitting.asReadonly();
  readonly status = this._status.asReadonly();

  readonly currentYear = new Date().getFullYear();

  loadAdvisorOptions(): void {
    // Faculty records only carry IDs; label each option with that person's name.
    forkJoin({ faculty: this.facultyApi.findAll(), people: this.personApi.findAll() }).subscribe({
      next: ({ faculty, people }) => {
        const names = new Map(people.map((p) => [p.id, `${p.first_name} ${p.last_name}`]));
        this._advisorOptions.set(
          faculty.map((member) => ({ value: String(member.id), label: names.get(member.id) ?? `Faculty #${member.id}` })),
        );
      },
      error: (error: unknown) =>
        this._status.set({ kind: 'error', message: `Could not load advisors: ${errorMessage(error)}` }),
    });
  }

  /** Emits once on success; errors are reported through `status` instead of the stream. */
  createClub(request: NewClubRequest): Observable<void> {
    if (this._submitting()) {
      return EMPTY;
    }
    this._submitting.set(true);
    this._status.set(null);

    return this.clubApi.create({ name: request.clubName }).pipe(
      switchMap(() =>
        request.facultyId === null
          ? of(undefined)
          : this.advisorApi.create({
              faculty_id: request.facultyId,
              club_name: request.clubName,
              start_date: `${this.currentYear}-01-01`, // These shouldn't be hardcoded like this - should be handled by backend.
              end_date: `${this.currentYear}-12-31`,
            }),
      ),
      tap(() => this._status.set({ kind: 'success', message: `Club "${request.clubName}" was created.` })),
      map(() => undefined),
      catchError((error: unknown) => {
        this._status.set({ kind: 'error', message: errorMessage(error) });
        return EMPTY;
      }),
      finalize(() => this._submitting.set(false)),
    );
  }
}
