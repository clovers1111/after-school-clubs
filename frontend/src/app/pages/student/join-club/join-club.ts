import { Component, input } from '@angular/core';
import type { Student } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-join-club',
  styleUrl: './join-club.css',
  templateUrl: './join-club.html',
})
export class JoinClub {
  readonly student = input.required<Student>();
}
