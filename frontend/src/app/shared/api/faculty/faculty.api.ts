import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindFacultyResponse } from './faculty.model';

@Injectable({ providedIn: 'root' })
export class FacultyApi extends ApiClient {
  protected readonly resourcePath = 'faculty';

  findAll(): Observable<FindFacultyResponse[]> {
    return this.get<FindFacultyResponse[]>(`v1/${this.resourcePath}`);
  }
}
