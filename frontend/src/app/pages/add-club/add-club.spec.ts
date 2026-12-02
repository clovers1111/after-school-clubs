import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddClub } from './add-club';

const API = 'http://127.0.0.1:5050/v1';

describe('AddClub', () => {
  let fixture: ComponentFixture<AddClub>;
  let http: HttpTestingController;
  const year = new Date().getFullYear();

  const el = (): HTMLElement => fixture.nativeElement;

  const fillAndSubmit = async (name: string, facultyId = '') => {
    const input = el().querySelector<HTMLInputElement>('input#clubName')!;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    const select = el().querySelector<HTMLSelectElement>('select#facultyId')!;
    select.value = facultyId;
    select.dispatchEvent(new Event('change'));
    el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddClub],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddClub);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();

    http.expectOne(`${API}/faculty`).flush([{ id: 7, department: 'Math' }]);
    http.expectOne(`${API}/people/find`).flush([{ id: 7, first_name: 'Ada', last_name: 'Lovelace' }]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('lists faculty by name in the advisor dropdown', () => {
    const options = Array.from(el().querySelectorAll('select#facultyId option')).map((o) => o.textContent?.trim());
    expect(options).toEqual(['No advisor (optional)', 'Ada Lovelace']);
  });

  it('creates the club, assigns the advisor for the current year, and clears the form', async () => {
    await fillAndSubmit('Chess', '7');

    const clubReq = http.expectOne(`${API}/clubs/create`);
    expect(clubReq.request.method).toBe('POST');
    expect(clubReq.request.body).toEqual({ name: 'Chess' });
    clubReq.flush({ name: 'Chess' });

    const advisorReq = http.expectOne(`${API}/advisors/create`);
    expect(advisorReq.request.body).toEqual({
      faculty_id: 7,
      club_name: 'Chess',
      start_date: `${year}-01-01`,
      end_date: `${year}-12-31`,
    });
    advisorReq.flush(advisorReq.request.body);
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="success"]')?.textContent).toContain('Chess');
    expect(el().querySelector<HTMLInputElement>('input#clubName')!.value).toBe('');
  });

  it('creates the club without an advisor when none is selected', async () => {
    await fillAndSubmit('Chess');

    http.expectOne(`${API}/clubs/create`).flush({ name: 'Chess' });
    http.expectNone(`${API}/advisors/create`);
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="success"]')?.textContent).toContain('Chess');
  });

  it('shows the API error and keeps the inputs when creation fails', async () => {
    await fillAndSubmit('Chess', '7');

    http.expectOne(`${API}/clubs/create`).flush('Club already exists', { status: 409, statusText: 'Conflict' });
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="error"]')?.textContent).toContain('Club already exists');
    expect(el().querySelector<HTMLInputElement>('input#clubName')!.value).toBe('Chess');
  });

  it('does not submit when fields are empty', async () => {
    el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    http.expectNone(`${API}/clubs`);
  });
});
