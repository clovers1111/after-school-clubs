import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateTimeInput } from './date-time-input';

describe('DateTimeInput', () => {
  let fixture: ComponentFixture<DateTimeInput>;
  let component: DateTimeInput;
  let emitted: (string | null)[];
  let changes: string[];

  const el = (): HTMLElement => fixture.nativeElement;
  const field = (part: string) => el().querySelector<HTMLInputElement>(`.${part}-input`)!;
  const enter = (part: string, value: string) => {
    field(part).value = value;
    field(part).dispatchEvent(new Event('input'));
    field(part).dispatchEvent(new Event('blur'));
  };
  /** Enters day, month, year, hour, minute in that order, blurring after each. */
  const enterAll = (day: string, month: string, year: string, hour: string, minute: string) => {
    enter('day', day);
    enter('month', month);
    enter('year', year);
    enter('hour', hour);
    enter('minute', minute);
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(DateTimeInput);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('inputId', 'start');
    emitted = [];
    changes = [];
    component.valueChange.subscribe((v) => emitted.push(v));
    component.registerOnChange((v) => changes.push(v));
    await fixture.whenStable();
  });

  it('renders five fields in day, month, year, hour, minute order', () => {
    const fields = Array.from(el().querySelectorAll('input'));
    expect(fields.map((f) => f.getAttribute('aria-label'))).toEqual(['Day', 'Month', 'Year', 'Hour', 'Min']);
    expect(fields.map((f) => f.id)).toEqual(['start', 'start-month', 'start-year', 'start-hour', 'start-minute']);
  });

  it('emits on every blur, null until every part is valid, then the combined date-time', () => {
    enterAll('5', '3', '2026', '9', '7');

    expect(emitted).toEqual([null, null, null, null, '2026-03-05T09:07']);
    expect(changes.at(-1)).toBe('2026-03-05T09:07');
  });

  it('emits again when a single part changes', () => {
    enterAll('5', '3', '2026', '23', '59');
    enter('day', '6');

    expect(emitted.at(-1)).toBe('2026-03-06T23:59');
  });

  it.each([
    ['31', '2', '2026', '10', '0'],
    ['29', '2', '2027', '10', '0'],
    ['0', '3', '2026', '10', '0'],
    ['5', '13', '2026', '10', '0'],
    ['5', '3', '999', '10', '0'],
    ['5', '3', '2026', '24', '0'],
    ['5', '3', '2026', '10', '60'],
    ['5', '3', '2026', '10', ''],
  ])('emits null for %s/%s/%s %s:%s', (day, month, year, hour, minute) => {
    enterAll(day, month, year, hour, minute);

    expect(emitted.at(-1)).toBeNull();
  });

  it('accepts 29 February in a leap year', () => {
    enterAll('29', '2', '2028', '0', '0');

    expect(emitted.at(-1)).toBe('2028-02-29T00:00');
  });

  it('shows a written value and clears on an empty one', async () => {
    component.writeValue('2026-12-10T15:30');
    await fixture.whenStable();
    expect(['day', 'month', 'year', 'hour', 'minute'].map((p) => field(p).value)).toEqual(['10', '12', '2026', '15', '30']);

    component.writeValue('');
    await fixture.whenStable();
    expect(['day', 'month', 'year', 'hour', 'minute'].map((p) => field(p).value)).toEqual(['', '', '', '', '']);
  });

  it('disables every field', async () => {
    component.setDisabledState(true);
    await fixture.whenStable();

    expect(Array.from(el().querySelectorAll('input')).every((f) => f.disabled)).toBe(true);
  });
});
