import { Component, forwardRef, input, output, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

type Part = 'day' | 'month' | 'year' | 'hour' | 'minute';

interface PartField {
  key: Part;
  label: string;
  min: number;
  max: number;
}

const PARTS: readonly PartField[] = [
  { key: 'day', label: 'Day', min: 1, max: 31 },
  { key: 'month', label: 'Month', min: 1, max: 12 },
  { key: 'year', label: 'Year', min: 1000, max: 9999 },
  { key: 'hour', label: 'Hour', min: 0, max: 23 },
  { key: 'minute', label: 'Min', min: 0, max: 59 },
];

const EMPTY: Record<Part, string> = { day: '', month: '', year: '', hour: '', minute: '' };

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Five number fields — day, month, year, hour (24-hour) and minute. Every blur of any field emits the
 * combined local date-time as `YYYY-MM-DDTHH:mm`, or null while any part is missing or out of range.
 * Also works as a form control, holding that string (or '' when incomplete).
 */
@Component({
  selector: 'app-date-time-input',
  styleUrl: './date-time-input.css',
  templateUrl: './date-time-input.html',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateTimeInput), multi: true }],
})
export class DateTimeInput implements ControlValueAccessor {
  /** Id for the day field, so an outside <label for> can point at it; the others get `<id>-<part>`. */
  readonly inputId = input<string>();

  readonly valueChange = output<string | null>();

  protected readonly parts = PARTS;
  protected readonly values = signal<Record<Part, string>>(EMPTY);
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected fieldId(part: Part): string | null {
    const id = this.inputId();
    if (!id) {
      return null;
    }
    return part === 'day' ? id : `${id}-${part}`;
  }

  protected onInput(part: Part, value: string): void {
    this.values.update((values) => ({ ...values, [part]: value }));
  }

  protected onBlur(): void {
    const value = this.combine();
    this.onTouched();
    this.onChange(value ?? '');
    this.valueChange.emit(value);
  }

  writeValue(value: string | null): void {
    // Only ever given what this component produced (`YYYY-MM-DDTHH:mm`) or '' to clear.
    if (!value) {
      this.values.set(EMPTY);
      return;
    }
    const [date, time] = value.split('T');
    const [year, month, day] = date.split('-');
    const [hour, minute] = time.split(':');
    this.values.set({ day, month, year, hour, minute });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  /** The combined local date-time, or null if any field is empty, not a whole number, or out of range. */
  private combine(): string | null {
    const numbers = {} as Record<Part, number>;
    for (const { key, min, max } of PARTS) {
      const text = this.values()[key].trim();
      const n = Number(text);
      if (text === '' || !Number.isInteger(n) || n < min || n > max) {
        return null;
      }
      numbers[key] = n;
    }

    const { day, month, year, hour, minute } = numbers;
    // Reject days the month doesn't have (e.g. 31 Feb), which Date would otherwise roll into the next month.
    if (new Date(Date.UTC(year, month - 1, day)).getUTCDate() !== day) {
      return null;
    }
    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
  }
}
