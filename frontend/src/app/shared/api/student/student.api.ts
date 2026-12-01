import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindStudentResponse } from './student.model';

@Injectable({ providedIn: 'root' })
export class StudentApi extends ApiClient {
  protected readonly resourcePath = 'students';

  findAll(): Observable<FindStudentResponse[]> {
    return this.get<FindStudentResponse[]>(`v1/${this.resourcePath}`);
  }

  findByLastName(lastName: string): Observable<FindStudentResponse[]> {
    return this.get<FindStudentResponse[]>(`v1/${this.resourcePath}/find`, { last_name: lastName });
  }
}
