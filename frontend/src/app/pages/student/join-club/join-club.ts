import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { errorMessage, MembershipApi } from '../../../shared/api';
import { StatusMessage } from '../../../shared/ui';
import type { StatusKind } from '../../../shared/ui';
import { FeatureJoinClub } from './feature-join-club/feature-join-club';

interface JoinStatus {
  kind: StatusKind;
  message: string;
}

@Component({
  imports: [FeatureJoinClub, StatusMessage],
  selector: 'app-join-club',
  styleUrl: './join-club.css',
  templateUrl: './join-club.html',
})
export class JoinClub {
  private readonly membershipApi = inject(MembershipApi);

  readonly studentId = input.required<number>();

  // Re-fetch whenever the student changes; an in-flight request for the previous student is cancelled.
  protected readonly clubs = rxResource({
    params: () => this.studentId(),
    stream: ({ params }) => this.membershipApi.findJoinableClubs(params),
    defaultValue: [],
  });

  protected readonly joining = signal(false);
  // A result message belongs to one student, so it's cleared when the student changes.
  protected readonly status = linkedSignal<number, JoinStatus | null>({
    source: this.studentId,
    computation: () => null,
  });

  protected onJoin(selection: ReadonlySet<string>): void {
    const clubNames = [...selection];
    this.joining.set(true);
    this.status.set(null);

    this.membershipApi
      .create({ student_id: this.studentId(), club_names: clubNames })
      .pipe(
        // Whatever happened, the joinable list may have changed.
        finalize(() => {
          this.joining.set(false);
          this.clubs.reload();
        }),
      )
      .subscribe({
        next: ({ club_names }) =>
          this.status.set({ kind: 'success', message: `Joined: ${club_names.join(', ')}` }),
        error: (error: unknown) => this.status.set({ kind: 'error', message: this.joinFailure(error, clubNames) }),
      });
  }

  private joinFailure(error: unknown, requested: string[]): string {
    const failed =
      error instanceof HttpErrorResponse && Array.isArray(error.error?.club_names) ? error.error.club_names : null;
    if (failed) {
      return `The following clubs failed to persist: ${failed.join(', ')}`;
    }
    return `Could not join ${requested.join(', ')}: ${errorMessage(error)}`;
  }

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
