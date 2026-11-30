import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Event } from './event.model';

@Injectable({ providedIn: 'root' })
export class EventApi extends ApiClient {
  protected readonly resourcePath = 'events';

  findAll(): Observable<Event[]> {
    return this.get<Event[]>();
  }
}
