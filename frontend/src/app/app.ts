import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/ui/navbar/navbar';
import type { NavbarOrientation } from './shared/ui/navbar/navbar';
import type { NavItem } from './shared/ui/navbar/nav-item';

@Component({
  imports: [RouterOutlet, Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('profile-web');
  protected readonly navOrientation: NavbarOrientation = 'horizontal';
  protected readonly navItems: NavItem[] = [
    { id: 'clubs', label: 'Clubs', route: '/clubs' },
    { id: 'student', label: 'Student', route: '/student' },
    { id: 'add-club', label: 'Add Club', route: '/add-club' },
  ];
}
