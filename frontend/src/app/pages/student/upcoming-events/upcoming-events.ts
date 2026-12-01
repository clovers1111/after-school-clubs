import { Component, input } from '@angular/core';
import type { FindStudentResponse } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-upcoming-events',
  styleUrl: './upcoming-events.css',
  templateUrl: './upcoming-events.html',
})
export class UpcomingEvents {
  readonly student = input.required<FindStudentResponse>();
}
