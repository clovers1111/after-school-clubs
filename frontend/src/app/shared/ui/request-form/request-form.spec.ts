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
});
