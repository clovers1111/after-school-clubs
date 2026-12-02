import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindLocationResponse } from './location.model';

@Injectable({ providedIn: 'root' })
export class LocationApi extends ApiClient {
  protected readonly resourcePath = 'locations';

  findAll(): Observable<FindLocationResponse[]> {
    return this.get<FindLocationResponse[]>(`v1/${this.resourcePath}/find`);
  }
}
