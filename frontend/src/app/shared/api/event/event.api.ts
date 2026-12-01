import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { FindEventResponse } from './event.model';

@Injectable({ providedIn: 'root' })
export class EventApi extends ApiClient {
  protected readonly resourcePath = 'events';

  findAll(): Observable<FindEventResponse[]> {
    return this.get<FindEventResponse[]>();
  }
}
