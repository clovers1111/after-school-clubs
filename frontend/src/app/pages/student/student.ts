import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, EMPTY, startWith, Subject, switchMap, timer } from 'rxjs';
import type { FindStudentResponse } from '../../shared/api';
import { Navbar, SearchPanel, StatusMessage } from '../../shared/ui';
import type { NavItem, RequestField } from '../../shared/ui';
import { JoinClub } from './join-club/join-club';
import { StudentPageFacade } from './student-page.facade';
import { UpcomingEvents } from './upcoming-events/upcoming-events';
import { ActiveMemberships } from './active-memberships/active-memberships';

const SECTIONS = [
  { id: 'active-memberships', label: 'Active Memberships' },
  { id: 'upcoming-events', label: 'Upcoming Events' },
  { id: 'join-club', label: 'Join Club' },
] as const;

type StudentSection = (typeof SECTIONS)[number]['id'];

@Component({
  imports: [Navbar, SearchPanel, StatusMessage, ActiveMemberships, UpcomingEvents, JoinClub],
  providers: [StudentPageFacade],
  selector: 'app-student',
  styleUrl: './student.css',
  templateUrl: './student.html',
})
export class Student {
  protected readonly facade = inject(StudentPageFacade);
  private readonly searches = new Subject<{ lastName: string; immediate: boolean }>();

  protected readonly searchFields: RequestField[] = [
    { key: 'lastName', label: 'Search by last name', placeholder: 'Enter last name', required: true },
  ];

  protected readonly students = signal<FindStudentResponse[]>([]);
  protected readonly selectedStudent = signal<FindStudentResponse | null>(null);
  protected readonly activeSection = signal<StudentSection>('active-memberships');

  protected readonly navItems = computed<NavItem[]>(() => {
    const disabled = this.selectedStudent() === null;
    return SECTIONS.map((section) => ({ ...section, disabled }));
  });

  constructor() {
    this.searches.pipe(
      startWith({ lastName: '', immediate: false }),
      distinctUntilChanged((previous, current) =>
        !current.immediate && previous.lastName === current.lastName,
      ),
      switchMap(({ lastName, immediate }) => {
        this.selectedStudent.set(null);
        this.students.set([]);
        this.facade.clearSearchError();

        if (!lastName) return EMPTY;
        if (immediate) return this.facade.searchByLastName(lastName);

        return timer(300).pipe(
          switchMap(() => this.facade.searchByLastName(lastName)),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe((students) => this.students.set(students));
  }

  protected onSearched(criteria: Record<string, string>, immediate: boolean): void {
    this.searches.next({ lastName: criteria['lastName'].trim(), immediate });
  }

  protected onStudentSelected(student: FindStudentResponse): void {
    this.selectedStudent.set(student);
    this.activeSection.set('active-memberships');
  }

  protected onSectionSelected(id: string): void {
    const section = SECTIONS.find((s) => s.id === id);
    if (section) {
      this.activeSection.set(section.id);
    }
  }
}
