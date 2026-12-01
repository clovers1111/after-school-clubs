import { inject, Injectable } from '@angular/core';
import { ClubApi } from '../../api/club';
import type { FindClubResponse } from '../../api/club';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class ClubFacade extends EntityFacade<FindClubResponse> {
  protected readonly api = inject(ClubApi);

  readonly clubs = this.items;
}
