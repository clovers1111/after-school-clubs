import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { errorMessage, EventApi, LocationApi } from '../../../shared/api';
import type { FindEventResponse } from '../../../shared/api';
import { SelectableTable, StatusMessage } from '../../../shared/ui';
import type { TableColumn } from '../../../shared/ui';

/** An event with its location's name (and room) for display. */
type EventRow = FindEventResponse & { location: string };

@Component({
  imports: [SelectableTable, StatusMessage],
  selector: 'app-events',
  styleUrl: './events.css',
  templateUrl: './events.html',
})
export class Events {
  private readonly eventApi = inject(EventApi);
  private readonly locationApi = inject(LocationApi);

  readonly clubName = input.required<string>();
  readonly year = input.required<number>();

  protected readonly eventColumns: TableColumn<EventRow>[] = [
    { key: 'event_type', header: 'Type' },
    { key: 'description', header: 'Description' },
    { key: 'start_time', header: 'Start' },
    { key: 'end_time', header: 'End' },
    { key: 'location', header: 'Location' },
  ];

  // Re-fetch whenever the club or year changes; an in-flight request for the previous selection is cancelled.
  protected readonly events = rxResource({
    params: () => ({ clubName: this.clubName(), year: this.year() }),
    stream: ({ params }) => this.eventApi.findByClub(params.clubName, params.year),
    defaultValue: [],
  });

  // Events only carry a location ID; the name and room come from the location records, looked up by ID.
  private readonly locations = rxResource({ stream: () => this.locationApi.findAll(), defaultValue: [] });
  private readonly locationNames = computed(
    () =>
      new Map(
        (this.locations.error() ? [] : this.locations.value()).map((l) => [
          l.id,
          l.room_number ? `${l.location} (${l.room_number})` : l.location,
        ]),
      ),
  );

  protected readonly rows = computed<EventRow[]>(() =>
    (this.events.error() ? [] : this.events.value()).map((event) => ({
      ...event,
      location: this.locationNames().get(event.location_id) ?? `Location #${event.location_id}`,
    })),
  );

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
