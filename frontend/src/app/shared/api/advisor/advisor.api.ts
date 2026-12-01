import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../api-client';
import type { Advisor } from './advisor.model';

@Injectable({ providedIn: 'root' })
export class AdvisorApi extends ApiClient {
  protected readonly resourcePath = 'advisors';

  findAll(): Observable<Advisor[]> {
    return this.get<Advisor[]>();
  }

  create(advisor: Advisor): Observable<Advisor> {
    return this.post<Advisor>('create', advisor);
  }
}
