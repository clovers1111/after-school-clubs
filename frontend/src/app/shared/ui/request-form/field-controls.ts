import { FormControl, FormRecord, ValidatorFn, Validators } from '@angular/forms';
import { RequestField } from './request-field';

export type FieldFormGroup = FormRecord<FormControl<string>>;

export function createFieldFormGroup(): FieldFormGroup {
  return new FormRecord<FormControl<string>>({});
}

/**
 * Adds, removes and re-validates controls to match `fields`, keeping existing
 * values so a field-list update (e.g. options arriving) doesn't wipe user input.
 */
export function syncFieldControls(form: FieldFormGroup, fields: readonly RequestField[]): void {
  const keys = new Set(fields.map((field) => field.key));
  for (const name of Object.keys(form.controls)) {
    if (!keys.has(name)) {
      form.removeControl(name);
    }
  }

  for (const field of fields) {
    const validators = validatorsFor(field);
    const existing = form.controls[field.key];
    if (existing) {
      existing.setValidators(validators);
      existing.updateValueAndValidity({ emitEvent: false });
    } else {
      form.addControl(field.key, new FormControl(field.initialValue ?? '', { nonNullable: true, validators }));
    }
  }
}

function validatorsFor(field: RequestField): ValidatorFn[] {
  const validators: ValidatorFn[] = [];
  if (field.required) {
    validators.push(Validators.required);
  }
  if (field.maxLength !== undefined) {
    validators.push(Validators.maxLength(field.maxLength));
  }
  return validators;
}
