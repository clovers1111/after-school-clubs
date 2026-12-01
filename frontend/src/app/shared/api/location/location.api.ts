import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Location } from './location.model';

@Injectable({ providedIn: 'root' })
export class LocationApi extends ApiClient {
  protected readonly resourcePath = 'locations';

  findAll(): Observable<Location[]> {
    return this.get<Location[]>();
  }
}
