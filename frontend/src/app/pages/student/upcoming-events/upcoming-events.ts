import { Component, input } from '@angular/core';
import type { Student } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-upcoming-events',
  styleUrl: './upcoming-events.css',
  templateUrl: './upcoming-events.html',
})
export class UpcomingEvents {
  readonly student = input.required<Student>();
}
