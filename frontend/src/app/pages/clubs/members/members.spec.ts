import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindClubAdvisorResponse, FindClubMemberResponse } from '../../../shared/api';
import { Members } from './members';

const API = 'http://127.0.0.1:5050/v1';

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

  it('shows an empty message when the club has no students', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([]);
    await fixture.whenStable();

    expect(bodyText(tables()[1])).toEqual(['No students in this club in 2026.']);
  });

  it('re-fetches when the club name changes', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    fixture.componentRef.setInput('clubName', 'Robotics');
    fixture.detectChanges();

    advisorReq('Robotics').flush([{ ...advisor, first_name: 'Grace', last_name: 'Hopper' }]);
    studentReq('Robotics').flush([]);
    await fixture.whenStable();

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['Grace Hopper 2026-01-01 2026-12-31']);
    expect(bodyText(studentTable)).toEqual(['No students in this club in 2026.']);
  });

  it('re-fetches when the year changes', async () => {
    advisorReq('Chess').flush([advisor]);
    studentReq('Chess').flush([student]);
    await fixture.whenStable();

    fixture.componentRef.setInput('year', 2025);
    fixture.detectChanges();

    advisorReq('Chess', 2025).flush([{ ...advisor, start_date: '2025-01-01', end_date: '2025-12-31' }]);
    studentReq('Chess', 2025).flush([]);
    await fixture.whenStable();

    const [advisorTable, studentTable] = tables();
    expect(bodyText(advisorTable)).toEqual(['Ada Lovelace 2025-01-01 2025-12-31']);
    expect(bodyText(studentTable)).toEqual(['No students in this club in 2025.']);
  });

  describe('when the club has no advisor for the year', () => {
    const facultyReq = () => http.expectOne(`${API}/faculty`);
    const peopleReq = () => http.expectOne(`${API}/people/find`);
    const people = [
      { id: 7, first_name: 'Ada', last_name: 'Lovelace' },
      { id: 9, first_name: 'Grace', last_name: 'Hopper' },
    ];
    const createReq = () => http.expectOne((req) => req.method === 'POST' && req.url === `${API}/advisors/create`);
    const facultySelect = () => el().querySelector<HTMLSelectElement>('select#facultyId')!;
    // Lets a flushed response land, then runs effects so a resource whose params just changed
    // (faculty, once the advisors come back empty) sends its request. Not whenStable(): that would
    // wait on the faculty request itself.
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve));
      TestBed.tick();
    };

    beforeEach(async () => {
      advisorReq('Chess').flush([]);
      studentReq('Chess').flush([student]);
      await settle();
      facultyReq().flush([
        { id: 7, department: 'Math' },
        { id: 9, department: 'Art' },
      ]);
      peopleReq().flush(people);
      await fixture.whenStable();
    });

    const chooseAndAdd = async (facultyId: string) => {
      facultySelect().value = facultyId;
      facultySelect().dispatchEvent(new Event('change'));
      el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      fixture.detectChanges();
    };

    it('replaces the advisor table with a form listing the faculty by name', () => {
      expect(tables().length).toBe(1);
      expect(bodyText(tables()[0])).toEqual(['3 Sam Smith 9 2026-01-15 2026-06-01']);
      expect(el().querySelector('.no-advisor')?.textContent).toContain('This club has no advisor for 2026.');
      expect(Array.from(facultySelect().options).map((o) => o.textContent?.trim())).toEqual([
        'Select an advisor',
        'Ada Lovelace',
        'Grace Hopper',
      ]);
      expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Add Advisor');
    });

    it('adds the selected advisor for the year and immediately refetches the advisors', async () => {
      await chooseAndAdd('9');

      const req = createReq();
      expect(req.request.body).toEqual({
        faculty_id: 9,
        club_name: 'Chess',
        start_date: '2026-01-01',
        end_date: '2026-12-31',
      });
      req.flush(req.request.body, { status: 201, statusText: 'Created' });
      fixture.detectChanges();

      advisorReq('Chess').flush([{ ...advisor, faculty_id: 9 }]);
      await fixture.whenStable();

      expect(el().querySelector('select#facultyId')).toBeNull();
      expect(bodyText(tables()[0])).toEqual(['Ada Lovelace 2026-01-01 2026-12-31']);
      expect(el().querySelector('app-status-message[data-kind="success"]')?.textContent).toContain(
        'Added advisor Grace Hopper for 2026.',
      );
    });

    it('shows the error and still refetches when adding fails', async () => {
      await chooseAndAdd('7');

      createReq().flush(
        { message: 'Club "Chess" already has an advisor during those dates.' },
        { status: 409, statusText: 'Conflict' },
      );
      fixture.detectChanges();
      advisorReq('Chess').flush([]);
      await settle();
      facultyReq().flush([{ id: 7, department: 'Math' }]);
      peopleReq().flush(people);
      await fixture.whenStable();

      expect(el().querySelector('app-status-message[data-kind="error"]')?.textContent).toContain(
        'Could not add the advisor: Club "Chess" already has an advisor during those dates.',
      );
      expect(facultySelect()).toBeTruthy();
    });

    it('does not add without a selection', async () => {
      el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      await fixture.whenStable();

      http.expectNone(`${API}/advisors/create`);
    });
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
