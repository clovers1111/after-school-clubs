import { signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';

export interface ListApi<T> {
  findAll(): Observable<T[]>;
}

export abstract class EntityFacade<T> {
  protected abstract readonly api: ListApi<T>;

  private readonly _items = signal<readonly T[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<unknown>(null);

  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api
      .findAll()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (items) => this._items.set(items),
        error: (error: unknown) => this._error.set(error),
      });
  }
}
