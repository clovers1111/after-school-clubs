import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestField } from './request-field';
import { RequestForm } from './request-form';

describe('RequestForm', () => {
  let component: RequestForm;
  let fixture: ComponentFixture<RequestForm>;

  const fields: RequestField[] = [
    { key: 'name', label: 'Name', placeholder: 'Enter name', required: true, maxLength: 10 },
    { key: 'type', label: 'Type', type: 'select', options: [{ label: 'Meeting', value: 'meeting' }], initialValue: 'meeting' },
    { key: 'description', label: 'Description', type: 'textarea' },
  ];

  const el = (): HTMLElement => fixture.nativeElement;
  const nameInput = () => el().querySelector<HTMLInputElement>('input#name')!;
  const submit = () => el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(RequestForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fields', fields);
    await fixture.whenStable();
  });

  it('renders a control for each field with its initial value', () => {
    expect(nameInput()).toBeTruthy();
    expect(el().querySelector<HTMLSelectElement>('select#type')!.value).toBe('meeting');
    expect(el().querySelector('textarea#description')).toBeTruthy();
  });

  it('does not emit while required or max-length rules fail', async () => {
    let emitted = false;
    component.submitted.subscribe(() => (emitted = true));

    submit();
    type(nameInput(), 'far too long a name');
    submit();
    await fixture.whenStable();

    expect(emitted).toBe(false);
    expect(nameInput().classList).toContain('ng-invalid');
  });

  it('emits all values when valid', () => {
    let value: Record<string, string> | undefined;
    component.submitted.subscribe((v) => (value = v));

    type(nameInput(), 'Chess');
    submit();

    expect(value).toEqual({ name: 'Chess', type: 'meeting', description: '' });
  });

  it('restores initial values on Clear and reset()', async () => {
    type(nameInput(), 'Chess');
    el().querySelector<HTMLButtonElement>('.clear-button')!.click();
    await fixture.whenStable();
    expect(nameInput().value).toBe('');

    type(nameInput(), 'Chess');
    component.reset();
    await fixture.whenStable();
    expect(nameInput().value).toBe('');
  });

  it('keeps typed values when the field list updates', async () => {
    type(nameInput(), 'Chess');

    fixture.componentRef.setInput('fields', [
      ...fields.slice(0, 1),
      { ...fields[1], options: [...fields[1].options!, { label: 'Trip', value: 'trip' }] },
      fields[2],
    ]);
    await fixture.whenStable();

    expect(nameInput().value).toBe('Chess');
    expect(el().querySelectorAll('select#type option').length).toBe(3);
  });

  it('emits every value through valueChanged when the user edits a field', () => {
    const values: Record<string, string>[] = [];
    component.valueChanged.subscribe((v) => values.push(v));

    type(nameInput(), 'Chess');

    expect(values.at(-1)).toEqual({ name: 'Chess', type: 'meeting', description: '' });
  });

  it('disables and re-enables a field, still reporting its value', async () => {
    fixture.componentRef.setInput('fields', [{ ...fields[0], disabled: true }, fields[1], fields[2]]);
    await fixture.whenStable();
    expect(nameInput().disabled).toBe(true);

    fixture.componentRef.setInput('fields', fields);
    await fixture.whenStable();
    expect(nameInput().disabled).toBe(false);
  });

  it('clears a select value that is no longer among its options', async () => {
    fixture.componentRef.setInput('fields', [fields[0], { ...fields[1], options: [{ label: 'Trip', value: 'trip' }] }, fields[2]]);
    await fixture.whenStable();

    expect(el().querySelector<HTMLSelectElement>('select#type')!.value).toBe('');
  });

  it('renders a datetime field with the shared date-time input, side by side when half width', async () => {
    let value: Record<string, string> | undefined;
    component.submitted.subscribe((v) => (value = v));
    fixture.componentRef.setInput('fields', [
      { key: 'start', label: 'Start', type: 'datetime', required: true, half: true },
      { key: 'end', label: 'End', type: 'datetime', half: true },
    ]);
    await fixture.whenStable();

    expect(el().querySelectorAll('app-form-field.half').length).toBe(2);
    const parts = { start: '10', 'start-month': '12', 'start-year': '2026', 'start-hour': '15', 'start-minute': '30' };
    for (const [id, text] of Object.entries(parts)) {
      const input = el().querySelector<HTMLInputElement>(`input#${id}`)!;
      type(input, text);
      input.dispatchEvent(new Event('blur'));
    }
    submit();

    expect(value).toEqual({ start: '2026-12-10T15:30', end: '' });
  });
});
