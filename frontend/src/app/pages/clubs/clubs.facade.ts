import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of } from 'rxjs';
import { ClubApi, errorMessage } from '../../shared/api';
import type { FindClubByYearResponse } from '../../shared/api';

@Injectable()
export class ClubsFacade {
  private readonly clubApi = inject(ClubApi);

  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** Never errors: on failure it reports through `error` and emits an empty list. */
  searchByYear(year: number): Observable<FindClubByYearResponse[]> {
    this._loading.set(true);
    this._error.set(null);
    return this.clubApi.findByYear(year).pipe(
      catchError((error: unknown) => {
        this._error.set(`Could not load clubs for ${year}: ${errorMessage(error)}`);
        return of([]);
      }),
      finalize(() => this._loading.set(false)),
    );
  }
}
