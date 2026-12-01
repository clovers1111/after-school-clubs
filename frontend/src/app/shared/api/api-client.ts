import { HttpClient } from '@angular/common/http';
import { inject, InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  factory: () => 'http://localhost:5000/v1',
});

type QueryValue = string | number | boolean;
export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

export abstract class ApiClient {
  protected readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Resource segment appended to the base URL, e.g. 'clubs'. */
  protected abstract readonly resourcePath: string;

  protected get<T>(path = '', params?: QueryParams): Observable<T> {
    return this.http.get<T>(this.url(path), { params });
  }

  protected post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.url(path), body);
  }

  protected put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  protected patch<T>(path: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.url(path), body);
  }

  protected delete<T = void>(path: string): Observable<T> {
    return this.http.delete<T>(this.url(path));
  }

  private url(path: string): string {
    return [this.baseUrl.replace(/\/+$/, ''), this.resourcePath, path]
      .map((segment, i) => (i === 0 ? segment : segment.replace(/^\/+|\/+$/g, '')))
      .filter(Boolean)
      .join('/');
  }
}
