import { Component, input } from '@angular/core';

export type StatusKind = 'success' | 'error';

@Component({
  selector: 'app-status-message',
  styleUrl: './status-message.css',
  template: '{{ message() }}',
  host: {
    '[attr.data-kind]': 'kind()',
    '[attr.role]': "kind() === 'error' ? 'alert' : 'status'",
  },
})
export class StatusMessage {
  readonly message = input.required<string>();
  readonly kind = input<StatusKind>('error');
}
