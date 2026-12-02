import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { errorMessage, MembershipApi } from '../../../shared/api';
import type { FindClubResponse } from '../../../shared/api';
import { StatusMessage } from '../../../shared/ui';
import type { StatusKind } from '../../../shared/ui';
import { FeatureJoinClub } from '../join-club/feature-join-club/feature-join-club';

interface LeaveStatus {
  kind: StatusKind;
  message: string;
}

@Component({
  imports: [FeatureJoinClub, StatusMessage],
  selector: 'app-active-memberships',
  styleUrl: './active-memberships.css',
  templateUrl: './active-memberships.html',
})
export class ActiveMemberships {
  private readonly membershipApi = inject(MembershipApi);

  readonly studentId = input.required<number>();

  // Re-fetch whenever the student changes; an in-flight request for the previous student is cancelled.
  protected readonly memberships = rxResource({
    params: () => this.studentId(),
    stream: ({ params }) => this.membershipApi.findActiveByStudent(params),
    defaultValue: [],
  });

  /** The selectable list shows one row per club the student is actively in. */
  protected readonly clubs = computed<FindClubResponse[]>(() =>
    [...new Set(this.memberships.value().map((membership) => membership.club_name))].map((name) => ({ name })),
  );

  protected readonly leaving = signal(false);
  // A result message belongs to one student, so it's cleared when the student changes.
  protected readonly status = linkedSignal<number, LeaveStatus | null>({
    source: this.studentId,
    computation: () => null,
  });

  protected onLeave(selection: ReadonlySet<string>): void {
    const clubNames = [...selection];
    this.leaving.set(true);
    this.status.set(null);

    this.membershipApi
      .leave({ student_id: this.studentId(), club_names: clubNames })
      .pipe(
        // Whatever happened, the active memberships may have changed.
        finalize(() => {
          this.leaving.set(false);
          this.memberships.reload();
        }),
      )
      .subscribe({
        next: ({ club_names }) => this.status.set({ kind: 'success', message: `Left: ${club_names.join(', ')}` }),
        error: (error: unknown) => this.status.set({ kind: 'error', message: this.leaveFailure(error, clubNames) }),
      });
  }

  private leaveFailure(error: unknown, requested: string[]): string {
    const failed =
      error instanceof HttpErrorResponse && Array.isArray(error.error?.club_names) ? error.error.club_names : null;
    if (failed) {
      return `The following clubs failed to persist: ${failed.join(', ')}`;
    }
    return `Could not leave ${requested.join(', ')}: ${errorMessage(error)}`;
  }

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
