import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Student } from './student';

const API = 'http://127.0.0.1:5050/v1';

describe('Student', () => {
  let fixture: ComponentFixture<Student>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const sectionButtons = (): HTMLButtonElement[] => Array.from(el().querySelectorAll('button.nav-item'));
  const typeLastName = (lastName: string) => {
    const input = el().querySelector<HTMLInputElement>('input#lastName')!;
    input.value = lastName;
    input.dispatchEvent(new Event('input'));
  };

  const searchFor = async (lastName: string) => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      typeLastName(lastName);
      vi.advanceTimersByTime(300);
    } finally {
      vi.useRealTimers();
    }
    await fixture.whenStable();
  };

  const searchAndSelect = async (studentIndex: number) => {
    await searchFor('  Smith ');
    http
      .expectOne((req) => req.url === `${API}/students/find` && req.params.get('last_name') === 'Smith')
      .flush([
        { id: 3, grade: 9 },
        { id: 8, grade: 11 },
      ]);
    await fixture.whenStable();

    const results = el().querySelector<HTMLSelectElement>('select#searchResult')!;
    results.value = String(studentIndex);
    results.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    el().querySelector<HTMLButtonElement>('.select-button')!.click();
    fixture.detectChanges();

    // Active Memberships is the default section and loads the selected student's active memberships.
    const studentId = studentIndex === 0 ? 3 : 8;
    http
      .expectOne(
        (req) => req.url === `${API}/memberships/find-active` && req.params.get('student_id') === String(studentId),
      )
      .flush([]);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Student],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Student);
    http = TestBed.inject(HttpTestingController);
    // Names for the search results come from the people records.
    fixture.detectChanges();
    http.expectOne(`${API}/people/find`).flush([
      { id: 3, first_name: 'Sam', last_name: 'Smith' },
      { id: 8, first_name: 'Ana', last_name: 'Smith' },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('disables the section buttons until a student is selected', () => {
    expect(sectionButtons().map((b) => b.textContent?.trim())).toEqual(['Active Memberships', 'Upcoming Events', 'Join Club']);
    expect(sectionButtons().every((b) => b.disabled)).toBe(true);
    expect(el().querySelector('.placeholder')).toBeTruthy();
  });

  it('does not search without a last name', async () => {
    await searchFor('');

    http.expectNone((req) => req.url === `${API}/students/find`);
  });

  it('searches immediately on Search and cancels the pending search as you type', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      const button = el().querySelector<HTMLButtonElement>('.search-button')!;
      expect(button.disabled).toBe(false);
      typeLastName('Smith');
      http.expectNone((req) => req.url === `${API}/students/find`);

      button.click();
      http
        .expectOne((req) => req.url === `${API}/students/find` && req.params.get('last_name') === 'Smith')
        .flush([{ id: 3, grade: 9 }]);

      vi.advanceTimersByTime(300);
      http.expectNone((req) => req.url === `${API}/students/find`);
    } finally {
      vi.useRealTimers();
    }
  });

  it('enables the sections and shows Active Memberships for the selected student', async () => {
    await searchAndSelect(1);

    expect(sectionButtons().every((b) => !b.disabled)).toBe(true);
    expect(el().querySelector('.student-content h1')?.textContent).toBe('Ana Smith');
    expect(el().querySelector('app-active-memberships')).toBeTruthy();
    expect(sectionButtons()[0].classList).toContain('active');
  });

  it('switches sections when a section button is clicked', async () => {
    await searchAndSelect(0);

    sectionButtons()[2].click();
    fixture.detectChanges();

    // Join Club loads the clubs the selected student can join.
    http
      .expectOne((req) => req.url === `${API}/memberships/joinable` && req.params.get('student_id') === '3')
      .flush([]);
    await fixture.whenStable();

    expect(el().querySelector('app-join-club')).toBeTruthy();
    expect(el().querySelector('app-active-memberships')).toBeNull();
  });

  it('clears the selected student on a new search', async () => {
    await searchAndSelect(0);

    await searchFor('Jones');
    http.expectOne((req) => req.url === `${API}/students/find`).flush([]);
    await fixture.whenStable();

    expect(sectionButtons().every((b) => b.disabled)).toBe(true);
    expect(el().querySelector('.placeholder')).toBeTruthy();
  });

  it('shows the error when the search fails', async () => {
    await searchFor('Smith');
    http.expectOne((req) => req.url === `${API}/students/find`).flush('DB down', { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="error"]')?.textContent).toContain('DB down');
  });

  it('shows an error when no students match the last name', async () => {
    await searchFor('Nobody');
    http.expectOne((req) => req.url === `${API}/students/find`).flush([]);
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="error"]')?.textContent).toContain(
      'No students found with the last name "Nobody"',
    );
  });

  it('clears the error after a successful search', async () => {
    await searchFor('Nobody');
    http.expectOne((req) => req.url === `${API}/students/find`).flush([]);
    await fixture.whenStable();

    await searchFor('Smith');
    http.expectOne((req) => req.url === `${API}/students/find`).flush([{ id: 3, grade: 9 }]);
    await fixture.whenStable();

    expect(el().querySelector('app-status-message')).toBeNull();
  });
});
