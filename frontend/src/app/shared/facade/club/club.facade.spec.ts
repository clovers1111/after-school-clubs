import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { FindClubResponse } from '../../api/club';
import { ClubFacade } from './club.facade';

describe('ClubFacade', () => {
  let facade: ClubFacade;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    facade = TestBed.inject(ClubFacade);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads clubs from GET /v1/clubs', () => {
    const clubs: FindClubResponse[] = [{ name: 'Chess' }, { name: 'Robotics' }];

    facade.loadAll();
    expect(facade.loading()).toBe(true);

    const req = http.expectOne('http://127.0.0.1:5050/v1/clubs');
    expect(req.request.method).toBe('GET');
    req.flush(clubs);

    expect(facade.clubs()).toEqual(clubs);
    expect(facade.loading()).toBe(false);
    expect(facade.error()).toBeNull();
  });

  it('exposes the error and keeps existing clubs when the request fails', () => {
    facade.loadAll();
    http.expectOne('http://127.0.0.1:5050/v1/clubs').flush('boom', { status: 500, statusText: 'Server Error' });

    expect(facade.error()).toBeTruthy();
    expect(facade.loading()).toBe(false);
    expect(facade.clubs()).toEqual([]);
  });
});
