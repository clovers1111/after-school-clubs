import { inject, Injectable } from '@angular/core';
import { AdvisorApi } from '../../api/advisor';
import type { FindAdvisorResponse } from '../../api/advisor';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class AdvisorFacade extends EntityFacade<FindAdvisorResponse> {
  protected readonly api = inject(AdvisorApi);

  readonly advisors = this.items;
}
