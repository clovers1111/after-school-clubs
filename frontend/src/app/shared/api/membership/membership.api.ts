import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Membership } from './membership.model';

@Injectable({ providedIn: 'root' })
export class MembershipApi extends ApiClient {
  protected readonly resourcePath = 'memberships';

  findAll(): Observable<Membership[]> {
    return this.get<Membership[]>();
  }
}
