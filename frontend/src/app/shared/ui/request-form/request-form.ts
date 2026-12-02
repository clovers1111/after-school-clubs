import { Component, effect, input, output } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { Button } from '../button/button';
import { FormField } from '../form-field/form-field';
import { createFieldFormGroup, syncFieldControls } from './field-controls';
import { RequestField } from './request-field';

@Component({
  imports: [Button, FormField, ReactiveFormsModule],
  selector: 'app-request-form',
  styleUrl: './request-form.css',
  templateUrl: './request-form.html',
})
export class RequestForm {
  readonly fields = input.required<readonly RequestField[]>();
  readonly submitLabel = input('Submit Request');
  readonly clearLabel = input('Clear');

  readonly submitted = output<Record<string, string>>();

  protected readonly form = createFieldFormGroup();

  /** Every value (including disabled fields) whenever the user changes one, or on Clear/reset(). */
  readonly valueChanged = outputFromObservable(this.form.valueChanges.pipe(map(() => this.form.getRawValue())));

  constructor() {
    effect(() => syncFieldControls(this.form, this.fields()));
  }

  /** Restores every field to its `initialValue`; call after a successful save. */
  reset(): void {
    this.form.reset();
  }

  protected control(key: string): FormControl<string> {
    return this.form.controls[key];
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form.getRawValue());
  }
}
