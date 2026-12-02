import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateTimeInput } from './date-time-input';

describe('DateTimeInput', () => {
  let fixture: ComponentFixture<DateTimeInput>;
  let component: DateTimeInput;
  let emitted: (string | null)[];
  let changes: string[];

  const el = (): HTMLElement => fixture.nativeElement;
  const dateInput = () => el().querySelector<HTMLInputElement>('.date-input')!;
  const timeInput = () => el().querySelector<HTMLInputElement>('.time-input')!;
  const enter = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(DateTimeInput);
    component = fixture.componentInstance;
    emitted = [];
    changes = [];
    component.valueChange.subscribe((v) => emitted.push(v));
    component.registerOnChange((v) => changes.push(v));
    await fixture.whenStable();
  });

  it('emits on every blur, null until both parts are valid, then the combined date-time', () => {
    enter(dateInput(), '05/03/2026');
    enter(timeInput(), '9:07');

    expect(emitted).toEqual([null, '2026-03-05T09:07']);
    expect(changes).toEqual(['', '2026-03-05T09:07']);
  });

  it('emits again when only the date changes', () => {
    enter(dateInput(), '05/03/2026');
    enter(timeInput(), '23:59');
    enter(dateInput(), '06/03/2026');

    expect(emitted.at(-1)).toBe('2026-03-06T23:59');
  });

  it.each([
    ['31/02/2026', '10:00'],
    ['2026-03-05', '10:00'],
    ['05/13/2026', '10:00'],
    ['05/03/2026', '24:00'],
    ['05/03/2026', '10:60'],
    ['05/03/2026', '10.30'],
  ])('emits null for %s %s', (date, time) => {
    enter(dateInput(), date);
    enter(timeInput(), time);

    expect(emitted.at(-1)).toBeNull();
  });

  it('shows a written value and clears on an empty one', async () => {
    component.writeValue('2026-12-10T15:30');
    await fixture.whenStable();
    expect(dateInput().value).toBe('10/12/2026');
    expect(timeInput().value).toBe('15:30');

    component.writeValue('');
    await fixture.whenStable();
    expect(dateInput().value).toBe('');
    expect(timeInput().value).toBe('');
  });

  it('disables both fields', async () => {
    component.setDisabledState(true);
    await fixture.whenStable();

    expect(dateInput().disabled).toBe(true);
    expect(timeInput().disabled).toBe(true);
  });
});
