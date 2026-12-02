import { Component, forwardRef, input, output, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const TIME_PATTERN = /^(\d{1,2}):(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A date (dd/mm/yyyy) and a 24-hour time (hh:mm) entered as two fields. Every blur of either field
 * emits the combined local date-time as `YYYY-MM-DDTHH:mm`, or null while either part is missing or invalid.
 * Also works as a form control, holding that string (or '' when incomplete).
 */
@Component({
  selector: 'app-date-time-input',
  styleUrl: './date-time-input.css',
  templateUrl: './date-time-input.html',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateTimeInput), multi: true }],
})
export class DateTimeInput implements ControlValueAccessor {
  /** Id for the date field, so an outside <label for> can point at it; the time field gets `<id>-time`. */
  readonly inputId = input<string>();

  readonly valueChange = output<string | null>();

  protected readonly dateText = signal('');
  protected readonly timeText = signal('');
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected onBlur(): void {
    const value = this.parse();
    this.onTouched();
    this.onChange(value ?? '');
    this.valueChange.emit(value);
  }

  writeValue(value: string | null): void {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value ?? '');
    this.dateText.set(match ? `${match[3]}/${match[2]}/${match[1]}` : '');
    this.timeText.set(match ? `${match[4]}:${match[5]}` : '');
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

  /** The combined local date-time, or null if either field is empty or not a real date/time. */
  private parse(): string | null {
    const date = DATE_PATTERN.exec(this.dateText().trim());
    const time = TIME_PATTERN.exec(this.timeText().trim());
    if (!date || !time) {
      return null;
    }

    const [day, month, year] = [Number(date[1]), Number(date[2]), Number(date[3])];
    const [hour, minute] = [Number(time[1]), Number(time[2])];
    // Reject dates that don't exist (e.g. 31/02), which Date would otherwise roll into the next month.
    const check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      return null;
    }
    if (hour > 23 || minute > 59) {
      return null;
    }
    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
  }
}
