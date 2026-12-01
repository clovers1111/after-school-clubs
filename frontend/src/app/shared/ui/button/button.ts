import { Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

@Component({
  selector: 'button[appButton], a[appButton]',
  styleUrl: './button.css',
  template: '<ng-content />',
  host: { '[attr.data-variant]': 'variant()' },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
}
