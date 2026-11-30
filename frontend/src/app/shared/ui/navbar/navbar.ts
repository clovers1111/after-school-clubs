import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from '../button/button';
import { NavItem } from './nav-item';

export type NavbarOrientation = 'vertical' | 'horizontal';

@Component({
  imports: [Button, RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  readonly items = input.required<readonly NavItem[]>();
  readonly orientation = input<NavbarOrientation>('vertical');
  readonly brand = input<string>();
  readonly brandRoute = input('/');
  /** Highlights a non-route item; route items highlight from the current URL. */
  readonly activeId = input<string>();

  readonly itemSelected = output<string>();
}
