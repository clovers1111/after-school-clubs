import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindEventResponse } from '../../../shared/api';
import { Events } from './events';

const API = 'http://127.0.0.1:5050/v1';

describe('Events', () => {
  let fixture: ComponentFixture<Events>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const bodyText = (): string[] =>
    Array.from(el().querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td'))
        .map((td) => td.textContent?.trim())
        .join(' '),
    );

  const eventsReq = (club: string, year = 2026) =>
    http.expectOne(
      (req) =>
        req.url === `${API}/events/find` &&
        req.params.get('club_name') === club &&
        req.params.get('year') === String(year),
    );

  const event: FindEventResponse = {
    club_name: 'Chess',
    start_time: '2026-03-01T15:00:00',
    end_time: '2026-03-01T16:00:00',
    event_type: 'Meeting',
    description: 'Weekly practice',
    location_id: 4,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Events],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Events);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('clubName', 'Chess');
    fixture.componentRef.setInput('year', 2026);
    // Not whenStable(): the pending request keeps the fixture unstable until it's flushed.
    fixture.detectChanges();
    // Location names for the table come from the location records.
    http.expectOne(`${API}/locations/find`).flush([{ id: 4, location: 'Smith Hall', room_number: '202' }]);
  });

  afterEach(() => http.verify());

  it('loads the club events for the year into the table', async () => {
    eventsReq('Chess').flush([event]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['Meeting Weekly practice 2026-03-01T15:00:00 2026-03-01T16:00:00 Smith Hall (202)']);
  });

  it('shows an empty message when the club has no events that year', async () => {
    eventsReq('Chess').flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['No events for this club in 2026.']);
  });

  it('re-fetches when the club or year changes', async () => {
    eventsReq('Chess').flush([event]);
    await fixture.whenStable();

    fixture.componentRef.setInput('clubName', 'Robotics');
    fixture.detectChanges();
    eventsReq('Robotics').flush([]);
    await fixture.whenStable();

    fixture.componentRef.setInput('year', 2025);
    fixture.detectChanges();
    eventsReq('Robotics', 2025).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['No events for this club in 2025.']);
  });

  it('reports a failed request', async () => {
    eventsReq('Chess').flush({ message: 'DB down' }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(el().querySelector('app-status-message')?.textContent).toContain('Could not load events: DB down');
    expect(el().querySelector('table')).toBeNull();
  });
});
