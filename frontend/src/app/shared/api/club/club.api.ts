import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindClubByYearResponse, FindClubResponse } from './club.model';

@Injectable({ providedIn: 'root' })
export class ClubApi extends ApiClient {
  protected readonly resourcePath = 'clubs';

  findAll(): Observable<FindClubResponse[]> {
    return this.get<FindClubResponse[]>();
  }

  findByYear(year: number): Observable<FindClubByYearResponse[]> {
    return this.get<FindClubByYearResponse[]>('', { year });
  }

  create(club: FindClubResponse): Observable<FindClubResponse> {
    return this.post<FindClubResponse>('create', club);
  }
}
