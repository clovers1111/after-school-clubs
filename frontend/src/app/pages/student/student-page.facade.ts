import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of, tap } from 'rxjs';
import { errorMessage, StudentApi } from '../../shared/api';
import type { FindStudentResponse } from '../../shared/api';

@Injectable()
export class StudentPageFacade {
  private readonly studentApi = inject(StudentApi);

  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  clearSearchError(): void {
    this._error.set(null);
  }

  /** Never errors: on failure it reports through `error` and emits an empty list. */
  searchByLastName(lastName: string): Observable<FindStudentResponse[]> {
    this._loading.set(true);
    this._error.set(null);
    return this.studentApi.findByLastName(lastName).pipe(
      tap((students) => {
        if (students.length === 0) {
          this._error.set(`No students found with the last name "${lastName}".`);
        }
      }),
      catchError((error: unknown) => {
        this._error.set(`Could not find students named "${lastName}": ${errorMessage(error)}`);
        return of([]);
      }),
      finalize(() => this._loading.set(false)),
    );
  }
}
