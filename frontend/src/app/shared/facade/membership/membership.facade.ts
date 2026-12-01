import { inject, Injectable } from '@angular/core';
import { MembershipApi } from '../../api/membership';
import type { FindMembershipResponse } from '../../api/membership';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class MembershipFacade extends EntityFacade<FindMembershipResponse> {
  protected readonly api = inject(MembershipApi);

  readonly memberships = this.items;
}
