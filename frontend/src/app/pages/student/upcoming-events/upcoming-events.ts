import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { errorMessage, EventApi } from '../../../shared/api';
import type { FindEventResponse } from '../../../shared/api';
import { SelectableTable, StatusMessage } from '../../../shared/ui';
import type { TableColumn } from '../../../shared/ui';

@Component({
  imports: [SelectableTable, StatusMessage],
  selector: 'app-upcoming-events',
  styleUrl: './upcoming-events.css',
  templateUrl: './upcoming-events.html',
})
export class UpcomingEvents {
  private readonly eventApi = inject(EventApi);

  readonly studentId = input.required<number>();

  protected readonly eventColumns: TableColumn<FindEventResponse>[] = [
    { key: 'club_name', header: 'Club' },
    { key: 'event_type', header: 'Type' },
    { key: 'description', header: 'Description' },
    { key: 'start_time', header: 'Start' },
    { key: 'end_time', header: 'End' },
    { key: 'location_id', header: 'Location ID' }, // TODO: Get the full location name
  ];

  // Re-fetch whenever the student changes; an in-flight request for the previous student is cancelled.
  protected readonly events = rxResource({
    params: () => this.studentId(),
    stream: ({ params }) => this.eventApi.findUpcomingByStudent(params),
    defaultValue: [],
  });

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
