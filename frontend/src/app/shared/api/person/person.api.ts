import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindPersonResponse } from './person.model';

@Injectable({ providedIn: 'root' })
export class PersonApi extends ApiClient {
  protected readonly resourcePath = 'people';

  findAll(): Observable<FindPersonResponse[]> {
    return this.get<FindPersonResponse[]>(`v1/${this.resourcePath}/find`);
  }
}
