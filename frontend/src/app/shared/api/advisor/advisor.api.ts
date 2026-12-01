import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindAdvisorResponse, FindClubAdvisorResponse } from './advisor.model';

@Injectable({ providedIn: 'root' })
export class AdvisorApi extends ApiClient {
  protected readonly resourcePath = 'advisors';

  findAll(): Observable<FindAdvisorResponse[]> {
    return this.get<FindAdvisorResponse[]>();
  }

  findByClub(clubName: string, year: number): Observable<FindClubAdvisorResponse[]> {
    return this.get<FindClubAdvisorResponse[]>('find', { club_name: clubName, year });
  }

  create(advisor: FindAdvisorResponse): Observable<FindAdvisorResponse> {
    return this.post<FindAdvisorResponse>('create', advisor);
  }
}
