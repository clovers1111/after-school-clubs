import { Component, input } from '@angular/core';
import type { Club } from '../../../shared/api';

@Component({
  imports: [],
  selector: 'app-members',
  styleUrl: './members.css',
  templateUrl: './members.html',
})
export class Members {
  readonly club = input.required<Club>();
}
