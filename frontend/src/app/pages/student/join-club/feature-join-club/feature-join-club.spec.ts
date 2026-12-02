import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { FindClubResponse } from '../../../../shared/api';
import { FeatureJoinClub } from './feature-join-club';

describe('FeatureJoinClub', () => {
  let fixture: ComponentFixture<FeatureJoinClub>;
  let emitted: ReadonlySet<string>[];

  const clubs: FindClubResponse[] = [{ name: 'Art' }, { name: 'Chess' }, { name: 'Drama' }];

  const el = (): HTMLElement => fixture.nativeElement;
  const rows = (): HTMLTableRowElement[] => Array.from(el().querySelectorAll('tbody tr'));
  const joinButton = (): HTMLButtonElement => el().querySelector<HTMLButtonElement>('.join-button')!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FeatureJoinClub] }).compileComponents();

    fixture = TestBed.createComponent(FeatureJoinClub);
    fixture.componentRef.setInput('clubs', clubs);
    emitted = [];
    fixture.componentInstance.join.subscribe((selection) => emitted.push(selection));
    await fixture.whenStable();
  });

  it('keeps Join disabled until a club is selected', async () => {
    expect(joinButton().disabled).toBe(true);

    rows()[0].click();
    await fixture.whenStable();
    expect(joinButton().disabled).toBe(false);

    rows()[0].click();
    await fixture.whenStable();
    expect(joinButton().disabled).toBe(true);
  });

  it('emits the selected club names as a set when Join is clicked', async () => {
    rows()[2].click();
    rows()[0].click();
    await fixture.whenStable();

    joinButton().click();

    expect(emitted.length).toBe(1);
    expect([...emitted[0]].sort()).toEqual(['Art', 'Drama']);
  });

  it('clears the selection when new clubs arrive', async () => {
    rows()[0].click();
    await fixture.whenStable();

    fixture.componentRef.setInput('clubs', [{ name: 'Chess' }]);
    await fixture.whenStable();

    expect(joinButton().disabled).toBe(true);
    expect(el().querySelectorAll('tr.selected').length).toBe(0);
  });

  it('shows the configured action label', async () => {
    expect(joinButton().textContent?.trim()).toBe('Join');

    fixture.componentRef.setInput('actionLabel', 'Leave');
    await fixture.whenStable();

    expect(joinButton().textContent?.trim()).toBe('Leave');
  });

  it('disables Join while busy', async () => {
    rows()[0].click();
    fixture.componentRef.setInput('busy', true);
    await fixture.whenStable();

    expect(joinButton().disabled).toBe(true);
    joinButton().click();
    expect(emitted.length).toBe(0);
  });
});
