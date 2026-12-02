import { Component, computed, inject, signal } from '@angular/core';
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

  protected onSearched(criteria: Record<string, string>): void {
    this.selectedStudent.set(null);
    this.facade.searchByLastName(criteria['lastName'].trim()).subscribe((students) => this.students.set(students));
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
