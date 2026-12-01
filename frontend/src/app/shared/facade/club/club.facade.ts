import { inject, Injectable } from '@angular/core';
import { ClubApi } from '../../api/club';
import type { Club } from '../../api/club';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class ClubFacade extends EntityFacade<Club> {
  protected readonly api = inject(ClubApi);

  readonly clubs = this.items;
}
