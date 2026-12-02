import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindClubResponse } from '../club/club.model';
import type {
  CreateMembershipsRequest,
  CreateMembershipsResponse,
  FindClubMemberResponse,
  FindMembershipResponse,
  LeaveMembershipsRequest,
  LeaveMembershipsResponse,
} from './membership.model';

@Injectable({ providedIn: 'root' })
export class MembershipApi extends ApiClient {
  protected readonly resourcePath = 'memberships';

  findAll(): Observable<FindMembershipResponse[]> {
    return this.get<FindMembershipResponse[]>(`v1/${this.resourcePath}`);
  }

  /** Memberships with no end date or one that hasn't passed yet. */
  findActiveByStudent(studentId: number): Observable<FindMembershipResponse[]> {
    return this.get<FindMembershipResponse[]>(`v1/${this.resourcePath}/find-active`, { student_id: studentId });
  }

  /** Clubs the student has no active membership in. */
  findJoinableClubs(studentId: number): Observable<FindClubResponse[]> {
    return this.get<FindClubResponse[]>(`v1/${this.resourcePath}/joinable`, { student_id: studentId });
  }

  /** Saves every membership in one transaction: all of them persist, or none do. */
  create(request: CreateMembershipsRequest): Observable<CreateMembershipsResponse> {
    return this.post<CreateMembershipsResponse>(`v1/${this.resourcePath}/create`, request);
  }

  /** Ends every active membership in one transaction: all of them are left, or none are. */
  leave(request: LeaveMembershipsRequest): Observable<LeaveMembershipsResponse> {
    return this.post<LeaveMembershipsResponse>(`v1/${this.resourcePath}/leave`, request);
  }

  findByClub(clubName: string, year: number): Observable<FindClubMemberResponse[]> {
    return this.get<FindClubMemberResponse[]>(`v1/${this.resourcePath}/find`, { club_name: clubName, year });
  }
}
