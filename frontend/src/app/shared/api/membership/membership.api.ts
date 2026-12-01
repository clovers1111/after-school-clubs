import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindClubMemberResponse, FindMembershipResponse } from './membership.model';

@Injectable({ providedIn: 'root' })
export class MembershipApi extends ApiClient {
  protected readonly resourcePath = 'memberships';

  findAll(): Observable<FindMembershipResponse[]> {
    return this.get<FindMembershipResponse[]>(`v1/${this.resourcePath}`);
  }

  findByClub(clubName: string, year: number): Observable<FindClubMemberResponse[]> {
    return this.get<FindClubMemberResponse[]>(`v1/${this.resourcePath}/find`, { club_name: clubName, year });
  }
}
