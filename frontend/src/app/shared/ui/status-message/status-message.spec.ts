import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusMessage } from './status-message';

describe('StatusMessage', () => {
  let fixture: ComponentFixture<StatusMessage>;
  const host = (): HTMLElement => fixture.nativeElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(StatusMessage);
    fixture.componentRef.setInput('message', 'Club already exists');
    await fixture.whenStable();
  });

  it('shows the message as an error alert by default', () => {
    expect(host().textContent?.trim()).toBe('Club already exists');
    expect(host().dataset['kind']).toBe('error');
    expect(host().getAttribute('role')).toBe('alert');
  });

  it('uses the polite status role for success', async () => {
    fixture.componentRef.setInput('kind', 'success');
    await fixture.whenStable();

    expect(host().dataset['kind']).toBe('success');
    expect(host().getAttribute('role')).toBe('status');
  });
});
