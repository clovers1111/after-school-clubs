import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-schedule-event',
  styleUrl: './schedule-event.css',
  templateUrl: './schedule-event.html',
})
export class ScheduleEvent {
  readonly clubName = input.required<string>();
}
