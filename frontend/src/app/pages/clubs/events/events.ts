import { Component, input } from '@angular/core';
import type { Club } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-events',
  styleUrl: './events.css',
  templateUrl: './events.html',
})
export class Events {
  readonly club = input.required<Club>();
}
