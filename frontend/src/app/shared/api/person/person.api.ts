import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Person } from './person.model';

@Injectable({ providedIn: 'root' })
export class PersonApi extends ApiClient {
  protected readonly resourcePath = 'people';

  findAll(): Observable<Person[]> {
    return this.get<Person[]>();
  }
}
