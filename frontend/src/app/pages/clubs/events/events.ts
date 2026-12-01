import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { errorMessage, EventApi } from '../../../shared/api';
import type { FindEventResponse } from '../../../shared/api';
import { SelectableTable, StatusMessage } from '../../../shared/ui';
import type { TableColumn } from '../../../shared/ui';

@Component({
  imports: [SelectableTable, StatusMessage],
  selector: 'app-events',
  styleUrl: './events.css',
  templateUrl: './events.html',
})
export class Events {
  private readonly eventApi = inject(EventApi);

  readonly clubName = input.required<string>();
  readonly year = input.required<number>();

  protected readonly eventColumns: TableColumn<FindEventResponse>[] = [
    { key: 'event_type', header: 'Type' },
    { key: 'description', header: 'Description' },
    { key: 'start_time', header: 'Start' },
    { key: 'end_time', header: 'End' },
    { key: 'location_id', header: 'Location ID' },
  ];

  // Re-fetch whenever the club or year changes; an in-flight request for the previous selection is cancelled.
  protected readonly events = rxResource({
    params: () => ({ clubName: this.clubName(), year: this.year() }),
    stream: ({ params }) => this.eventApi.findByClub(params.clubName, params.year),
    defaultValue: [],
  });

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
