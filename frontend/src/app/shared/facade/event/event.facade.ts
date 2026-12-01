import { inject, Injectable } from '@angular/core';
import { EventApi } from '../../api/event';
import type { FindEventResponse } from '../../api/event';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class EventFacade extends EntityFacade<FindEventResponse> {
  protected readonly api = inject(EventApi);

  readonly events = this.items;
}
