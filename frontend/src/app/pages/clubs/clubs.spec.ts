import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
const CURRENT_YEAR = String(new Date().getFullYear());
import { Clubs } from './clubs';

const API = 'http://127.0.0.1:5050/v1';

describe('Clubs', () => {
  let fixture: ComponentFixture<Clubs>;
  let http: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement;
  const sectionButtons = (): HTMLButtonElement[] => Array.from(el().querySelectorAll('button.nav-item'));

  const searchAndSelect = async (clubIndex: number) => {
    el().querySelector<HTMLButtonElement>('.search-button')!.click();
    http
      .expectOne((req) => req.url === `${API}/clubs` && req.params.get('year') === CURRENT_YEAR)
      .flush([{ name: 'Chess' }, { name: 'Robotics' }]);
    await fixture.whenStable();

    const results = el().querySelector<HTMLSelectElement>('select#searchResult')!;
    results.value = String(clubIndex);
    results.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    el().querySelector<HTMLButtonElement>('.select-button')!.click();
    fixture.detectChanges();

    // Events is the default section and loads its own data for the selected club.
    const club = clubIndex === 0 ? 'Chess' : 'Robotics';
    http
      .expectOne(
        (req) =>
          req.url === `${API}/events/find` &&
          req.params.get('club_name') === club &&
          req.params.get('year') === CURRENT_YEAR,
      )
      .flush([]);
    http.expectOne(`${API}/locations/find`).flush([]);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clubs],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Clubs);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('disables the section buttons until a club is selected', () => {
    expect(sectionButtons().map((b) => b.textContent?.trim())).toEqual(['Events', 'Members', 'Schedule Event']);
    expect(sectionButtons().every((b) => b.disabled)).toBe(true);
    expect(el().querySelector('.placeholder')).toBeTruthy();
  });

  it('enables the sections and shows Events for the selected club', async () => {
    await searchAndSelect(1);

    expect(sectionButtons().every((b) => !b.disabled)).toBe(true);
    expect(el().querySelector('.club-content h1')?.textContent).toBe('Robotics');
    expect(el().querySelector('app-events')).toBeTruthy();
    expect(sectionButtons()[0].classList).toContain('active');
  });

  it('switches sections when a section button is clicked', async () => {
    await searchAndSelect(0);

    sectionButtons()[1].click();
    fixture.detectChanges();

    // Members loads its own data for the selected club.
    http.expectOne((req) => req.url === `${API}/advisors/find` && req.params.get('club_name') === 'Chess' && req.params.get('year') === CURRENT_YEAR).flush([{ faculty_id: 7, first_name: 'Ada', last_name: 'Lovelace', start_date: `${CURRENT_YEAR}-01-01`, end_date: `${CURRENT_YEAR}-12-31` }]);
    http.expectOne((req) => req.url === `${API}/memberships/find` && req.params.get('club_name') === 'Chess' && req.params.get('year') === CURRENT_YEAR).flush([]);
    await fixture.whenStable();

    expect(el().querySelector('app-members')).toBeTruthy();
    expect(el().querySelector('app-events')).toBeNull();
  });

  it('clears the selected club on a new search', async () => {
    await searchAndSelect(0);

    el().querySelector<HTMLButtonElement>('.search-button')!.click();
    http.expectOne((req) => req.url === `${API}/clubs`).flush([]);
    await fixture.whenStable();

    expect(sectionButtons().every((b) => b.disabled)).toBe(true);
    expect(el().querySelector('.placeholder')).toBeTruthy();
  });

  it('shows the error when the search fails', async () => {
    el().querySelector<HTMLButtonElement>('.search-button')!.click();
    http.expectOne((req) => req.url === `${API}/clubs`).flush('DB down', { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(el().querySelector('app-status-message[data-kind="error"]')?.textContent).toContain('DB down');
  });
});
