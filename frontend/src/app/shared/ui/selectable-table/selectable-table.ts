import { Component, input, linkedSignal, output } from '@angular/core';
import { TableColumn } from './table-column';

@Component({
  selector: 'app-selectable-table',
  styleUrl: './selectable-table.css',
  templateUrl: './selectable-table.html',
})
export class SelectableTable<T extends object> {
  readonly columns = input.required<readonly TableColumn<T>[]>();
  readonly rows = input.required<readonly T[]>();
  readonly selectable = input(false);
  readonly maxHeight = input('400px');
  readonly emptyMessage = input('No records found');

  readonly selectionChange = output<T[]>();

  // Reset whenever new rows arrive so stale references from a previous fetch aren't kept.
  private readonly selected = linkedSignal<readonly T[], ReadonlySet<T>>({
    source: this.rows,
    computation: () => new Set<T>(),
  });

  protected isSelected(row: T): boolean {
    return this.selected().has(row);
  }

  protected toggle(row: T): void {
    if (!this.selectable()) {
      return;
    }
    const next = new Set(this.selected());
    if (next.has(row)) {
      next.delete(row);
    } else {
      next.add(row);
    }
    this.selected.set(next);
    this.selectionChange.emit(this.rows().filter((r) => next.has(r)));
  }

  protected cell(row: T, column: TableColumn<T>): unknown {
    return row[column.key];
  }
}
