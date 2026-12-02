import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindMembershipResponse } from '../../../shared/api';
import { ActiveMemberships } from './active-memberships';

const API = 'http://127.0.0.1:5050/v1';

describe('ActiveMemberships', () => {
  let fixture: ComponentFixture<ActiveMemberships>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const rows = (): HTMLTableRowElement[] => Array.from(el().querySelectorAll('tbody tr'));
  const bodyText = (): string[] =>
    rows().map((tr) =>
      Array.from(tr.querySelectorAll('td'))
        .map((td) => td.textContent?.trim())
        .join(' '),
    );
  const leaveButton = (): HTMLButtonElement => el().querySelector<HTMLButtonElement>('.join-button')!;
  const status = (): HTMLElement | null => el().querySelector('app-status-message');

  const activeReq = (studentId: number) =>
    http.expectOne(
      (req) => req.url === `${API}/memberships/find-active` && req.params.get('student_id') === String(studentId),
    );
  const leaveReq = () => http.expectOne((req) => req.method === 'POST' && req.url === `${API}/memberships/leave`);

  const membership = (club_name: string): FindMembershipResponse => ({
    student_id: 3,
    club_name,
    start_date: '2026-01-15',
    end_date: '2026-12-31',
  });

  /** Select the given rows and click Leave; returns the leave request. */
  const selectAndLeave = async (...indexes: number[]) => {
    indexes.forEach((i) => rows()[i].click());
    await fixture.whenStable();
    leaveButton().click();
    fixture.detectChanges();
    return leaveReq();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActiveMemberships],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ActiveMemberships);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('studentId', 3);
    // Not whenStable(): the pending request keeps the fixture unstable until it's flushed.
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it("lists the clubs from the student's active memberships with a Leave button", async () => {
    activeReq(3).flush([membership('Chess'), membership('Art')]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['Chess', 'Art']);
    expect(leaveButton().textContent?.trim()).toBe('Leave');
    expect(leaveButton().disabled).toBe(true);
  });

  it('shows an empty message when the student has no active memberships', async () => {
    activeReq(3).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['This student has no active memberships.']);
  });

  it('re-fetches when the student changes', async () => {
    activeReq(3).flush([membership('Chess')]);
    await fixture.whenStable();

    fixture.componentRef.setInput('studentId', 8);
    fixture.detectChanges();
    activeReq(8).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['This student has no active memberships.']);
  });

  it('reports a failed load', async () => {
    activeReq(3).flush({ message: 'DB down' }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(status()?.textContent).toContain('Could not load active memberships: DB down');
    expect(el().querySelector('table')).toBeNull();
  });

  it('leaves the selected clubs, reports them, and re-fetches active memberships', async () => {
    activeReq(3).flush([membership('Art'), membership('Chess'), membership('Drama')]);
    await fixture.whenStable();

    const req = await selectAndLeave(0, 2);
    expect(req.request.body.student_id).toBe(3);
    expect([...req.request.body.club_names].sort()).toEqual(['Art', 'Drama']);
    expect(leaveButton().disabled).toBe(true);

    req.flush({ club_names: ['Art', 'Drama'] });
    fixture.detectChanges();
    activeReq(3).flush([membership('Chess')]);
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('success');
    expect(status()?.textContent).toContain('Left: Art, Drama');
    expect(bodyText()).toEqual(['Chess']);
  });

  it('lists the clubs that failed to persist and still re-fetches', async () => {
    activeReq(3).flush([membership('Art'), membership('Chess')]);
    await fixture.whenStable();

    const req = await selectAndLeave(1);
    req.flush(
      { message: 'The following clubs failed to persist: Chess', club_names: ['Chess'] },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    activeReq(3).flush([membership('Art'), membership('Chess')]);
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('error');
    expect(status()?.textContent).toContain('The following clubs failed to persist: Chess');
    expect(bodyText()).toEqual(['Art', 'Chess']);
  });
});
