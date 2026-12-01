import { Component, input } from '@angular/core';
import type { Club } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-schedule-event',
  styleUrl: './schedule-event.css',
  templateUrl: './schedule-event.html',
})
export class ScheduleEvent {
  readonly club = input.required<Club>();
}
