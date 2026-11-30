import { inject, Injectable } from '@angular/core';
import { StudentApi } from '../../api/student';
import type { Student } from '../../api/student';
import { EntityFacade } from '../entity-facade';

@Injectable({ providedIn: 'root' })
export class StudentFacade extends EntityFacade<Student> {
  protected readonly api = inject(StudentApi);

  readonly students = this.items;
}
