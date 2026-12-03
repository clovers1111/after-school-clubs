import { FormControl, FormRecord, ValidatorFn, Validators } from '@angular/forms';
import { RequestField } from './request-field';

export type FieldFormGroup = FormRecord<FormControl<string>>;

export function createFieldFormGroup(): FieldFormGroup {
  return new FormRecord<FormControl<string>>({});
}

/**
 * Adds, removes, re-validates and enables/disables controls to match `fields`, keeping existing
 * values so a field-list update (e.g. options arriving) doesn't wipe user input. A select whose
 * value is no longer among its options is cleared, e.g. a room after its location changes.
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
    let control = form.controls[field.key];
    if (control) {
      control.setValidators(validators);
      control.updateValueAndValidity({ emitEvent: false });
    } else {
      control = new FormControl(field.initialValue ?? '', { nonNullable: true, validators });
      form.addControl(field.key, control);
    }

    if (field.type === 'select' && control.value !== '' && !field.options?.some((o) => o.value === control.value)) {
      control.setValue('', { emitEvent: false });
    }
    if (field.disabled && control.enabled) {
      control.disable({ emitEvent: false });
    } else if (!field.disabled && control.disabled) {
      control.enable({ emitEvent: false });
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
  if (field.pattern !== undefined) {
    validators.push(Validators.pattern(field.pattern));
  }
  return validators;
}
