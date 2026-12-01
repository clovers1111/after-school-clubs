import { Component, input } from '@angular/core';
import type { Student } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-view-clubs',
  styleUrl: './view-clubs.css',
  templateUrl: './view-clubs.html',
})
export class ViewClubs {
  readonly student = input.required<Student>();
}
