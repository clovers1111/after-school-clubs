import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindLocationResponse } from '../../../shared/api';
import { ScheduleEvent } from './schedule-event';

const API = 'http://127.0.0.1:5050/v1';

describe('ScheduleEvent', () => {
  let fixture: ComponentFixture<ScheduleEvent>;
  let http: HttpTestingController;

  const locations: FindLocationResponse[] = [
    { id: 4, location: 'Arts Building', room_number: null },
    { id: 5, location: 'Arts Building', room_number: '5' },
    { id: 3, location: 'Gym', room_number: null },
    { id: 1, location: 'Smith Hall', room_number: '101' },
    { id: 2, location: 'Smith Hall', room_number: '202' },
  ];

  const el = (): HTMLElement => fixture.nativeElement;
  const select = (id: string) => el().querySelector<HTMLSelectElement>(`select#${id}`)!;
  const input = (id: string) => el().querySelector<HTMLInputElement>(`input#${id}`)!;
  const optionLabels = (id: string) => Array.from(select(id).options).map((o) => o.textContent?.trim());
  const status = (): HTMLElement | null => el().querySelector('app-status-message');

  const choose = async (id: string, value: string) => {
    select(id).value = value;
    select(id).dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const enter = (target: HTMLInputElement, value: string, blur = false) => {
    target.value = value;
    target.dispatchEvent(new Event('input'));
    if (blur) {
      target.dispatchEvent(new Event('blur'));
    }
  };
  /** Fills a date-time field's five parts: `day/month/year hour:minute`. */
  const enterDateTime = (key: string, date: string, time: string) => {
    const [day, month, year] = date.split('/');
    const [hour, minute] = time.split(':');
    enter(input(key), day, true);
    enter(input(`${key}-month`), month, true);
    enter(input(`${key}-year`), year, true);
    enter(input(`${key}-hour`), hour, true);
    enter(input(`${key}-minute`), minute, true);
  };
  const submit = async () => {
    el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  };
  const fillValidForm = async (location: string, room?: string) => {
    await choose('location', location);
    if (room) {
      await choose('room', room);
    }
    await choose('eventType', 'FIELD_TRIP');
    enter(input('description'), '  Museum visit ');
    enterDateTime('start', '10/12/2026', '09:00');
    enterDateTime('end', '10/12/2026', '15:30');
    await fixture.whenStable();
  };
  const createReq = () => http.expectOne((req) => req.method === 'POST' && req.url === `${API}/events/create`);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleEvent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ScheduleEvent);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('clubName', 'Chess');
    // Not whenStable(): the pending request keeps the fixture unstable until it's flushed.
    fixture.detectChanges();
    http.expectOne(`${API}/locations/find`).flush(locations);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('renders the fields in order with location names and labelled event types', () => {
    const labels = Array.from(el().querySelectorAll('label')).map((l) => l.textContent?.trim());
    expect(labels).toEqual(['Location', 'Room', 'Event Type', 'Description', 'Start', 'End']);
    expect(optionLabels('location')).toEqual(['Select a location', 'Arts Building', 'Gym', 'Smith Hall']);
    expect(optionLabels('eventType')).toEqual(['Select an event type', 'Field Trip', 'Meeting']);
    expect(input('start-minute')).toBeTruthy();
    expect(input('end-minute')).toBeTruthy();
  });

  it("enables the room dropdown with that location's rooms, and disables it when there are none", async () => {
    expect(select('room').disabled).toBe(true);

    await choose('location', 'Smith Hall');
    expect(select('room').disabled).toBe(false);
    expect(optionLabels('room')).toEqual(['Select a room', '101', '202']);

    await choose('room', '2');
    await choose('location', 'Gym');
    expect(select('room').disabled).toBe(true);
    expect(select('room').value).toBe('');
    expect(optionLabels('room')).toEqual(['No rooms']);
  });

  it('sends the room’s location ID and the event details, then resets the form', async () => {
    await fillValidForm('Smith Hall', '2');
    await submit();

    const req = createReq();
    expect(req.request.body).toEqual({
      club_name: 'Chess',
      location_id: 2,
      event_type: 'FIELD_TRIP',
      description: 'Museum visit',
      start_time: '2026-12-10T09:00',
      end_time: '2026-12-10T15:30',
    });
    req.flush(
      {
        club_name: 'Chess',
        location_id: 2,
        event_type: 'Field Trip',
        description: 'Museum visit',
        start_time: '2026-12-10T09:00:00',
        end_time: '2026-12-10T15:30:00',
      },
      { status: 201, statusText: 'Created' },
    );
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('success');
    expect(status()?.textContent).toContain('Scheduled Field Trip for Chess on 2026-12-10 09:00:00');
    expect(select('location').value).toBe('');
    expect(input('start').value).toBe('');
    expect(select('room').disabled).toBe(true);
  });

  it('uses the no-room record’s ID for a location without rooms', async () => {
    await fillValidForm('Gym');
    await submit();

    const req = createReq();
    expect(req.request.body.location_id).toBe(3);
    req.flush({ ...req.request.body, event_type: 'Field Trip', start_time: '2026-12-10T09:00:00' });
    await fixture.whenStable();
    expect(status()?.getAttribute('data-kind')).toBe('success');
  });

  it('requires a room when the location has rooms', async () => {
    await fillValidForm('Smith Hall');
    await submit();

    http.expectNone(`${API}/events/create`);
  });

  it('rejects an end that is not after the start without calling the API', async () => {
    await fillValidForm('Gym');
    enterDateTime('end', '10/12/2026', '08:00');
    await fixture.whenStable();
    await submit();

    http.expectNone(`${API}/events/create`);
    expect(status()?.textContent).toContain('The event must end after it starts.');
  });

  it('does not submit while a date-time is incomplete or invalid', async () => {
    await fillValidForm('Gym');
    enterDateTime('start', '31/02/2026', '09:00');
    await fixture.whenStable();
    await submit();

    http.expectNone(`${API}/events/create`);
  });

  it('shows the backend error and keeps the entered values', async () => {
    await fillValidForm('Gym');
    await submit();

    createReq().flush(
      { message: 'Location is already booked for another event during this time.' },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('error');
    expect(status()?.textContent).toContain('Location is already booked for another event during this time.');
    expect(select('location').value).toBe('Gym');
  });

  it('clears everything with the Clear button', async () => {
    await fillValidForm('Smith Hall', '1');
    el().querySelector<HTMLButtonElement>('.clear-button')!.click();
    await fixture.whenStable();

    expect(select('location').value).toBe('');
    expect(select('room').disabled).toBe(true);
    expect(input('description').value).toBe('');
    expect(input('start').value).toBe('');
    expect(input('end-minute').value).toBe('');
  });
});
