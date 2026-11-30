import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Faculty } from './faculty.model';

@Injectable({ providedIn: 'root' })
export class FacultyApi extends ApiClient {
  protected readonly resourcePath = 'faculty';

  findAll(): Observable<Faculty[]> {
    return this.get<Faculty[]>();
  }
}
