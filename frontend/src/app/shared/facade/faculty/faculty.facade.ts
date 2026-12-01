import { inject, Injectable } from '@angular/core';
import { FacultyApi } from '../../api/faculty';
import type { Faculty } from '../../api/faculty';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class FacultyFacade extends EntityFacade<Faculty> {
  protected readonly api = inject(FacultyApi);

  readonly faculty = this.items;
}
