import { Component, computed, inject, input, linkedSignal, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { errorMessage, EVENT_TYPE_LABELS, EventApi, EventType, LocationApi } from '../../../shared/api';
import type { FindLocationResponse } from '../../../shared/api';
import { RequestForm, StatusMessage } from '../../../shared/ui';
import type { RequestField, StatusKind } from '../../../shared/ui';

interface ScheduleStatus {
  kind: StatusKind;
  message: string;
}

@Component({
  imports: [RequestForm, StatusMessage],
  selector: 'app-schedule-event',
  styleUrl: './schedule-event.css',
  templateUrl: './schedule-event.html',
})
export class ScheduleEvent {
  private readonly locationApi = inject(LocationApi);
  private readonly eventApi = inject(EventApi);
  private readonly requestForm = viewChild(RequestForm);

  readonly clubName = input.required<string>();

  protected readonly locations = rxResource({
    stream: () => this.locationApi.findAll(),
    defaultValue: [],
  });

  /** Location name currently picked in the first dropdown; drives the room dropdown. */
  private readonly selectedLocation = signal('');

  private readonly locationNames = computed(() => [...new Set(this.locations.value().map((l) => l.location))]);

  private readonly roomsForSelected = computed(() =>
    this.locations.value().filter((l) => l.location === this.selectedLocation() && l.room_number !== null),
  );

  protected readonly fields = computed<RequestField[]>(() => {
    const picked = this.selectedLocation() !== '';
    const rooms = this.roomsForSelected();
    return [
      {
        key: 'location',
        label: 'Location',
        type: 'select',
        placeholder: this.locations.isLoading() ? 'Loading locations…' : 'Select a location',
        options: this.locationNames().map((name) => ({ label: name, value: name })),
        required: true,
        half: true,
      },
      {
        key: 'room',
        label: 'Room',
        type: 'select',
        placeholder: !picked ? 'Select a location first' : rooms.length ? 'Select a room' : 'No rooms',
        // The value is the location ID for that name + room.
        options: rooms.map((l) => ({ label: l.room_number!, value: String(l.id) })),
        required: rooms.length > 0,
        disabled: rooms.length === 0,
        half: true,
      },
      {
        key: 'eventType',
        label: 'Event Type',
        type: 'select',
        placeholder: 'Select an event type',
        options: Object.values(EventType).map((type) => ({ label: EVENT_TYPE_LABELS[type], value: type })),
        required: true,
      },
      { key: 'description', label: 'Description', placeholder: 'Enter a description', maxLength: 50 },
      { key: 'start', label: 'Start', type: 'datetime', required: true, half: true },
      { key: 'end', label: 'End', type: 'datetime', required: true, half: true },
    ];
  });

  protected readonly saving = signal(false);
  // A result message belongs to one club, so it's cleared when the club changes.
  protected readonly status = linkedSignal<string, ScheduleStatus | null>({
    source: this.clubName,
    computation: () => null,
  });

  protected onValueChanged(value: Record<string, string>): void {
    this.selectedLocation.set(value['location'] ?? '');
  }

  protected onSubmit(value: Record<string, string>): void {
    if (this.saving()) {
      return;
    }

    const locationId = this.locationIdFor(value['location'], value['room']);
    if (locationId === null) {
      this.status.set({ kind: 'error', message: 'Select a room for this location.' });
      return;
    }
    // Both are YYYY-MM-DDTHH:mm, so string order is time order.
    if (value['end'] <= value['start']) {
      this.status.set({ kind: 'error', message: 'The event must end after it starts.' });
      return;
    }

    this.saving.set(true);
    this.status.set(null);
    this.eventApi
      .create({
        club_name: this.clubName(),
        location_id: locationId,
        event_type: value['eventType'] as EventType,
        description: value['description'].trim() || null,
        start_time: value['start'],
        end_time: value['end'],
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (event) => {
          this.status.set({
            kind: 'success',
            message: `Scheduled ${event.event_type} for ${this.clubName()} on ${event.start_time.replace('T', ' ')}.`,
          });
          this.requestForm()?.reset();
        },
        error: (error: unknown) =>
          this.status.set({ kind: 'error', message: `Could not schedule the event: ${errorMessage(error)}` }),
      });
  }

  /** The picked room's location ID, or the location's no-room record when it has no rooms. */
  private locationIdFor(name: string, room: string): number | null {
    if (room) {
      return Number(room);
    }
    const noRoom: FindLocationResponse | undefined = this.locations
      .value()
      .find((l) => l.location === name && l.room_number === null);
    return noRoom?.id ?? null;
  }

  /** Resource errors wrap non-Error values (like HttpErrorResponse) in `cause`. */
  protected loadError(error: Error): string {
    return errorMessage(error.cause ?? error);
  }
}
