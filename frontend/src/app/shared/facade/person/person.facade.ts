import { inject, Injectable } from '@angular/core';
import { PersonApi } from '../../api/person';
import type { Person } from '../../api/person';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class PersonFacade extends EntityFacade<Person> {
  protected readonly api = inject(PersonApi);

  readonly people = this.items;
}
