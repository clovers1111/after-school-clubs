import { inject, Injectable } from '@angular/core';
import { MembershipApi } from '../../api/membership';
import type { Membership } from '../../api/membership';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class MembershipFacade extends EntityFacade<Membership> {
  protected readonly api = inject(MembershipApi);

  readonly memberships = this.items;
}
