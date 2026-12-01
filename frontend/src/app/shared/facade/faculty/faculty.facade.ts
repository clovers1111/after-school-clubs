import { inject, Injectable } from '@angular/core';
import { FacultyApi } from '../../api/faculty';
import type { FindFacultyResponse } from '../../api/faculty';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class FacultyFacade extends EntityFacade<FindFacultyResponse> {
  protected readonly api = inject(FacultyApi);

  readonly faculty = this.items;
}
