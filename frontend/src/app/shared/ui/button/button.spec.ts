import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button, ButtonVariant } from './button';

@Component({
  imports: [Button],
  template: `<button appButton [variant]="variant()" [disabled]="disabled()" (click)="clicks = clicks + 1">Save</button>`,
})
class Host {
  readonly variant = signal<ButtonVariant>('primary');
  readonly disabled = signal(false);
  clicks = 0;
}

describe('Button', () => {
  let fixture: ComponentFixture<Host>;
  const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('renders its content with the primary variant by default', () => {
    expect(button().textContent?.trim()).toBe('Save');
    expect(button().dataset['variant']).toBe('primary');
  });

  it('reflects the chosen variant', async () => {
    fixture.componentInstance.variant.set('secondary');
    await fixture.whenStable();

    expect(button().dataset['variant']).toBe('secondary');
  });

  it('does not fire clicks while disabled', async () => {
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();

    button().click();

    expect(button().disabled).toBe(true);
    expect(fixture.componentInstance.clicks).toBe(0);
  });
});
