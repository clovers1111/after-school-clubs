import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Student } from './student.model';

@Injectable({ providedIn: 'root' })
export class StudentApi extends ApiClient {
  protected readonly resourcePath = 'students';

  findAll(): Observable<Student[]> {
    return this.get<Student[]>();
  }

  findByLastName(lastName: string): Observable<Student[]> {
    return this.get<Student[]>('', { last_name: lastName });
  }
}
