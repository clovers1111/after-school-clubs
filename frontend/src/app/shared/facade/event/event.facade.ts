import { inject, Injectable } from '@angular/core';
import { EventApi } from '../../api/event';
import type { Event } from '../../api/event';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class EventFacade extends EntityFacade<Event> {
  protected readonly api = inject(EventApi);

  readonly events = this.items;
}
