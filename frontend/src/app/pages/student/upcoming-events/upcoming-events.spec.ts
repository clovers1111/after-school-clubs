import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindEventResponse } from '../../../shared/api';
import { UpcomingEvents } from './upcoming-events';

const API = 'http://127.0.0.1:5050/v1';

describe('UpcomingEvents', () => {
  let fixture: ComponentFixture<UpcomingEvents>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const bodyText = (): string[] =>
    Array.from(el().querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td'))
        .map((td) => td.textContent?.trim())
        .join(' '),
    );

  const upcomingReq = (studentId: number) =>
    http.expectOne(
      (req) => req.url === `${API}/events/find-upcoming` && req.params.get('student_id') === String(studentId),
    );

  const event: FindEventResponse = {
    club_name: 'Chess',
    start_time: '2026-12-10T15:00:00',
    end_time: '2026-12-10T16:00:00',
    event_type: 'Meeting',
    description: 'Weekly practice',
    location_id: 4,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpcomingEvents],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(UpcomingEvents);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('studentId', 3);
    // Not whenStable(): the pending request keeps the fixture unstable until it's flushed.
    fixture.detectChanges();
    // Location names for the table come from the location records.
    http.expectOne(`${API}/locations/find`).flush([{ id: 4, location: 'Smith Hall', room_number: '202' }]);
  });

  afterEach(() => http.verify());

  it("loads the upcoming events for the student's clubs into the table", async () => {
    upcomingReq(3).flush([event]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['Chess Meeting Weekly practice 2026-12-10T15:00:00 2026-12-10T16:00:00 Smith Hall (202)']);
  });

  it('shows an empty message when there are no upcoming events', async () => {
    upcomingReq(3).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(["No upcoming events for this student's clubs."]);
  });

  it('re-fetches when the student changes', async () => {
    upcomingReq(3).flush([event]);
    await fixture.whenStable();

    fixture.componentRef.setInput('studentId', 8);
    fixture.detectChanges();
    upcomingReq(8).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(["No upcoming events for this student's clubs."]);
  });

  it('reports a failed request', async () => {
    upcomingReq(3).flush({ message: 'DB down' }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(el().querySelector('app-status-message')?.textContent).toContain('Could not load upcoming events: DB down');
    expect(el().querySelector('table')).toBeNull();
  });
});
