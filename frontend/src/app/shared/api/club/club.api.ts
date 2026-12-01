import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Club } from './club.model';

@Injectable({ providedIn: 'root' })
export class ClubApi extends ApiClient {
  protected readonly resourcePath = 'clubs';

  findAll(): Observable<Club[]> {
    return this.get<Club[]>();
  }

  findByYear(year: number): Observable<Club[]> {
    return this.get<Club[]>('', { year });
  }

  create(club: Club): Observable<Club> {
    return this.post<Club>('create', club);
  }
}
