import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RequestField } from '../request-form/request-field';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-field',
  styleUrl: './form-field.css',
  templateUrl: './form-field.html',
})
export class FormField {
  readonly field = input.required<RequestField>();
  readonly control = input.required<FormControl<string>>();
}
