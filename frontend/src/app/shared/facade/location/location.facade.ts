import { inject, Injectable } from '@angular/core';
import { LocationApi } from '../../api/location';
import type { Location } from '../../api/location';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class LocationFacade extends EntityFacade<Location> {
  protected readonly api = inject(LocationApi);

  readonly locations = this.items;
}
