import { Component, computed, input, linkedSignal, output } from '@angular/core';
import type { FindClubResponse } from '../../../../shared/api';
import { Button, SelectableTable } from '../../../../shared/ui';
import type { TableColumn } from '../../../../shared/ui';

/** Presentational: shows clubs, tracks the selection, and emits it when the action button is clicked. No API calls. */
@Component({
  imports: [Button, SelectableTable],
  selector: 'app-feature-join-club',
  styleUrl: './feature-join-club.css',
  templateUrl: './feature-join-club.html',
})
export class FeatureJoinClub {
  readonly clubs = input.required<readonly FindClubResponse[]>();
  readonly emptyMessage = input('No records found');
  /** Text on the action button, e.g. 'Join' or 'Leave'. */
  readonly actionLabel = input('Join');
  /** Disables the action while the parent is saving or reloading. */
  readonly busy = input(false);

  readonly join = output<ReadonlySet<string>>();

  protected readonly clubColumns: TableColumn<FindClubResponse>[] = [{ key: 'name', header: 'Club' }];

  // Cleared whenever new clubs arrive, matching the table's own selection reset.
  protected readonly selected = linkedSignal<readonly FindClubResponse[], ReadonlySet<string>>({
    source: this.clubs,
    computation: () => new Set<string>(),
  });

  protected readonly canJoin = computed(() => this.selected().size > 0 && !this.busy());

  protected onSelectionChange(clubs: FindClubResponse[]): void {
    this.selected.set(new Set(clubs.map((club) => club.name)));
  }

  protected onJoin(): void {
    if (this.canJoin()) {
      this.join.emit(this.selected());
    }
  }
}
