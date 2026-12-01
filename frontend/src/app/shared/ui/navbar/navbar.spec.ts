import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavItem } from './nav-item';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  const items: NavItem[] = [
    { id: 'clubs', label: 'Clubs', route: '/clubs' },
    { id: 'events', label: 'Events' },
    { id: 'members', label: 'Members', disabled: true },
  ];

  const el = (): HTMLElement => fixture.nativeElement;
  const buttons = (): HTMLButtonElement[] => Array.from(el().querySelectorAll('button.nav-item'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', items);
    await fixture.whenStable();
  });

  it('renders route items as links and the rest as buttons', () => {
    const link = el().querySelector<HTMLAnchorElement>('a.nav-item')!;
    expect(link.textContent?.trim()).toBe('Clubs');
    expect(link.getAttribute('href')).toBe('/clubs');
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Events', 'Members']);
  });

  it('disables disabled items', () => {
    expect(buttons()[0].disabled).toBe(false);
    expect(buttons()[1].disabled).toBe(true);
  });

  it('emits the id of a clicked item and ignores disabled ones', () => {
    const selected: string[] = [];
    component.itemSelected.subscribe((id) => selected.push(id));

    buttons()[0].click();
    buttons()[1].click();

    expect(selected).toEqual(['events']);
  });

  it('highlights the active item', async () => {
    fixture.componentRef.setInput('activeId', 'events');
    await fixture.whenStable();

    expect(buttons()[0].classList).toContain('active');
    expect(buttons()[1].classList).not.toContain('active');
  });

  it('never highlights a disabled item', async () => {
    fixture.componentRef.setInput('activeId', 'members');
    await fixture.whenStable();

    expect(buttons()[1].classList).not.toContain('active');
  });

  it('shows the brand only when given', async () => {
    expect(el().querySelector('.brand')).toBeNull();

    fixture.componentRef.setInput('brand', 'Event Manager');
    await fixture.whenStable();

    expect(el().querySelector('.brand')?.textContent?.trim()).toBe('Event Manager');
  });

  it('is vertical by default and switches to horizontal', async () => {
    const nav = el().querySelector('nav')!;
    expect(nav.classList).not.toContain('horizontal');

    fixture.componentRef.setInput('orientation', 'horizontal');
    await fixture.whenStable();

    expect(nav.classList).toContain('horizontal');
  });
});

@Component({
  imports: [Navbar],
  template: `<app-navbar [items]="[]"><p class="projected">Search</p></app-navbar>`,
})
class ProjectionHost {}

describe('Navbar content projection', () => {
  it('renders projected content above the items', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ProjectionHost);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('nav .projected')?.textContent).toBe('Search');
  });
});
