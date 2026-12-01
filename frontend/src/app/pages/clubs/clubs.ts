import { Component, computed, inject, signal } from '@angular/core';
import type { FindClubByYearResponse } from '../../shared/api';
import { Navbar, SearchPanel, StatusMessage } from '../../shared/ui';
import type { NavItem, RequestField } from '../../shared/ui';
import { ClubsFacade } from './clubs.facade';
import { Events } from './events/events';
import { Members } from './members/members';
import { ScheduleEvent } from './schedule-event/schedule-event';

const SECTIONS = [
  { id: 'events', label: 'Events' },
  { id: 'members', label: 'Members' },
  { id: 'schedule-event', label: 'Schedule Event' },
] as const;

type ClubSection = (typeof SECTIONS)[number]['id'];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => String(CURRENT_YEAR - i));

@Component({
  imports: [Navbar, SearchPanel, StatusMessage, Events, Members, ScheduleEvent],
  providers: [ClubsFacade],
  selector: 'app-clubs',
  styleUrl: './clubs.css',
  templateUrl: './clubs.html',
})
export class Clubs {
  protected readonly facade = inject(ClubsFacade);

  protected readonly searchFields: RequestField[] = [
    {
      key: 'year',
      label: 'Search by year',
      type: 'select',
      options: YEARS.map((year) => ({ label: year, value: year })),
      initialValue: YEARS[0],
      required: true,
    },
  ];

  protected readonly clubs = signal<FindClubByYearResponse[]>([]);
  protected readonly selectedClub = signal<FindClubByYearResponse | null>(null);
  /** Year of the search that produced the current results. */
  protected readonly searchedYear = signal(Number(YEARS[0]));
  protected readonly activeSection = signal<ClubSection>('events');

  protected readonly navItems = computed<NavItem[]>(() => {
    const disabled = this.selectedClub() === null;
    return SECTIONS.map((section) => ({ ...section, disabled }));
  });

  protected onSearched(criteria: Record<string, string>): void {
    const year = Number(criteria['year']);
    this.selectedClub.set(null);
    this.searchedYear.set(year);
    this.facade.searchByYear(year).subscribe((clubs) => this.clubs.set(clubs));
  }

  protected onClubSelected(club: FindClubByYearResponse): void {
    this.selectedClub.set(club);
    this.activeSection.set('events');
  }

  protected onSectionSelected(id: string): void {
    const section = SECTIONS.find((s) => s.id === id);
    if (section) {
      this.activeSection.set(section.id);
    }
  }
}
