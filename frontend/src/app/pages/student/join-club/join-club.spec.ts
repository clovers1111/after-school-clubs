import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JoinClub } from './join-club';

const API = 'http://127.0.0.1:5050/v1';

describe('JoinClub', () => {
  let fixture: ComponentFixture<JoinClub>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const rows = (): HTMLTableRowElement[] => Array.from(el().querySelectorAll('tbody tr'));
  const bodyText = (): string[] =>
    rows().map((tr) =>
      Array.from(tr.querySelectorAll('td'))
        .map((td) => td.textContent?.trim())
        .join(' '),
    );
  const joinButton = (): HTMLButtonElement => el().querySelector<HTMLButtonElement>('.join-button')!;
  const status = (): HTMLElement | null => el().querySelector('app-status-message');

  const joinableReq = (studentId: number) =>
    http.expectOne(
      (req) => req.url === `${API}/memberships/joinable` && req.params.get('student_id') === String(studentId),
    );
  const createReq = () =>
    http.expectOne((req) => req.method === 'POST' && req.url === `${API}/memberships/create`);

  /** Select the given rows and click Join; returns the create request. */
  const selectAndJoin = async (...indexes: number[]) => {
    indexes.forEach((i) => rows()[i].click());
    await fixture.whenStable();
    joinButton().click();
    fixture.detectChanges();
    return createReq();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinClub],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(JoinClub);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('studentId', 3);
    // Not whenStable(): the pending request keeps the fixture unstable until it's flushed.
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('lists the clubs the student can join', async () => {
    joinableReq(3).flush([{ name: 'Art' }, { name: 'Drama' }]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['Art', 'Drama']);
  });

  it('shows an empty message when there are no clubs left to join', async () => {
    joinableReq(3).flush([]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['There are no clubs available to join.']);
  });

  it('re-fetches when the student changes', async () => {
    joinableReq(3).flush([{ name: 'Art' }]);
    await fixture.whenStable();

    fixture.componentRef.setInput('studentId', 8);
    fixture.detectChanges();
    joinableReq(8).flush([{ name: 'Chess' }]);
    await fixture.whenStable();

    expect(bodyText()).toEqual(['Chess']);
  });

  it('reports a failed load', async () => {
    joinableReq(3).flush({ message: 'DB down' }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(status()?.textContent).toContain('Could not load clubs: DB down');
    expect(el().querySelector('table')).toBeNull();
  });

  it('joins the selected clubs, reports them, and re-fetches the joinable clubs', async () => {
    joinableReq(3).flush([{ name: 'Art' }, { name: 'Chess' }, { name: 'Drama' }]);
    await fixture.whenStable();

    const req = await selectAndJoin(0, 2);
    expect(req.request.body.student_id).toBe(3);
    expect([...req.request.body.club_names].sort()).toEqual(['Art', 'Drama']);
    expect(joinButton().disabled).toBe(true);

    req.flush({ club_names: ['Art', 'Drama'] }, { status: 201, statusText: 'Created' });
    fixture.detectChanges();
    joinableReq(3).flush([{ name: 'Chess' }]);
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('success');
    expect(status()?.textContent).toContain('Joined: Art, Drama');
    expect(bodyText()).toEqual(['Chess']);
  });

  it('lists the clubs that failed to persist and still re-fetches', async () => {
    joinableReq(3).flush([{ name: 'Art' }, { name: 'Chess' }]);
    await fixture.whenStable();

    const req = await selectAndJoin(0, 1);
    req.flush(
      { message: 'The following clubs failed to persist: Art, Chess', club_names: ['Art', 'Chess'] },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    joinableReq(3).flush([{ name: 'Art' }, { name: 'Chess' }]);
    await fixture.whenStable();

    expect(status()?.getAttribute('data-kind')).toBe('error');
    expect(status()?.textContent).toContain('The following clubs failed to persist: Art, Chess');
    expect(bodyText()).toEqual(['Art', 'Chess']);
  });
});
