import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindClubAdvisorResponse, FindClubMemberResponse } from '../../../shared/api';
import { Members } from './members';

const API = 'http://127.0.0.1:5000/v1';

describe('Members', () => {
  let fixture: ComponentFixture<Members>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const tables = (): HTMLTableElement[] => Array.from(el().querySelectorAll('table'));
  const bodyText = (table: HTMLTableElement): string[] =>
    Array.from(table.querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td'))
        .map((td) => td.textContent?.trim())
        .join(' '),
    );

  const expectFind = (resource: string, club: string, year: number) =>
    http.expectOne(
      (req) =>
        req.url === `${API}/${resource}/find` &&
        req.params.get('club_name') === club &&
        req.params.get('year') === String(year),
    );
  const advisorReq = (club: string, year = 2026) => expectFind('advisors', club, year);
  const studentReq = (club: string, year = 2026) => expectFind('memberships', club, year);

  const advisor: FindClubAdvisorResponse = {
    faculty_id: 7,
    first_name: 'Ada',
    last_name: 'Lovelace',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
  };
  const student: FindClubMemberResponse = {
    student_id: 3,
    first_name: 'Sam',
    last_name: 'Smith',
    grade: 9,
    start_date: '2026-01-15',
    end_date: '2026-06-01',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Members],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Members);
    http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('clubName', 'Chess');
    fixture.componentRef.setInput('year', 2026);
    // Not whenStable(): the pending requests keep the fixture unstable until they're flushed.
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('loads advisors and students for the club into two stacked tables', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    const headings = Array.from(el().querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Advisors', 'Students']);

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['Ada Lovelace 2026-01-01 2026-12-31']);
    expect(bodyText(studentTable)).toEqual(['3 Sam Smith 9 2026-01-15 2026-06-01']);
  });

  it('shows empty messages when the club has no advisors or students', async () => {
    advisorReq('Chess').flush([]);
    studentReq('Chess').flush([]);
    await fixture.whenStable();

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['No advisors for this club in 2026.']);
    expect(bodyText(studentTable)).toEqual(['No students in this club in 2026.']);
  });

  it('re-fetches when the club name changes', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    fixture.componentRef.setInput('clubName', 'Robotics');
    fixture.detectChanges();

    advisorReq('Robotics').flush([]);
    studentReq('Robotics').flush([]);
    await fixture.whenStable();

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['No advisors for this club in 2026.']);
    expect(bodyText(studentTable)).toEqual(['No students in this club in 2026.']);
  });

  it('re-fetches when the year changes', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    fixture.componentRef.setInput('year', 2025);
    fixture.detectChanges();

    advisorReq('Chess', 2025).flush([]);
    studentReq('Chess', 2025).flush([]);
    await fixture.whenStable();

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['No advisors for this club in 2025.']);
    expect(bodyText(studentTable)).toEqual(['No students in this club in 2025.']);
  });

  it('reports a failed request without hiding the other table', async () => {
    advisorReq('Chess').flush({ message: 'DB down' }, { status: 500, statusText: 'Error' });
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    expect(el().querySelector('app-status-message')?.textContent).toContain('Could not load advisors: DB down');
    expect(tables().length).toBe(1);
    expect(bodyText(tables()[0])).toEqual(['3 Sam Smith 9 2026-01-15 2026-06-01']);
  });
});
