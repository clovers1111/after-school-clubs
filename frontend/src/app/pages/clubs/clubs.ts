import { Component, computed, inject, signal } from '@angular/core';
import type { Club } from '../../shared/api';
import { Navbar, SearchPanel, SelectableTable, StatusMessage } from '../../shared/ui';
import type { NavItem, RequestField, TableColumn } from '../../shared/ui';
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
type ClubAdvisor = NonNullable<Club['advisors']>[number];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => String(CURRENT_YEAR - i));

@Component({
  imports: [Navbar, SearchPanel, SelectableTable, StatusMessage, Events, Members, ScheduleEvent],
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

  protected readonly advisorColumns: TableColumn<ClubAdvisor>[] = [
    { key: 'first_name', header: 'First Name' },
    { key: 'last_name', header: 'Last Name' },
    { key: 'start_date', header: 'Start Date' },
    { key: 'end_date', header: 'End Date' },
  ];

  protected readonly clubs = signal<Club[]>([]);
  protected readonly selectedClub = signal<Club | null>(null);
  protected readonly activeSection = signal<ClubSection>('events');

  protected readonly navItems = computed<NavItem[]>(() => {
    const disabled = this.selectedClub() === null;
    return SECTIONS.map((section) => ({ ...section, disabled }));
  });

  protected onSearched(criteria: Record<string, string>): void {
    this.selectedClub.set(null);
    this.facade.searchByYear(Number(criteria['year'])).subscribe((clubs) => this.clubs.set(clubs));
  }

  protected onClubSelected(club: Club): void {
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
