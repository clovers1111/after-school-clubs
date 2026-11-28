import { Component, OnInit} from '@angular/core';

interface ScheduledEvent {
  id: number;
  name: string;
  clubName: string;
  startDate: string;
  eventType: 'meeting' | 'field-trip'
}

interface CalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: Boolean;
  events: ScheduledEvent[];
}

@Component({
  imports: [],
  selector: 'app-calendar',
  styleUrl: './calendar.css',
  templateUrl: './calendar.html',
})
export class Calendar implements OnInit {
  // month currently displayed
  displayedDate = new Date();

  // 42 boxes displayed
  calendarDays: CalendarDay[] = [];

  readonly weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Temporary data until the database API is connected
  events: ScheduledEvent[] = [
    {
      id: 1,
      name: 'Cybersecurity Workshop',
      clubName: 'Cybersecurity Club',
      startDate: '2026-11-03T17:00',
      eventType: 'meeting'
    },
    {
      id: 2,
      name: 'Museum Field Trip',
      clubName: 'History Club',
      startDate: '2026-11-12T09:00',
      eventType: 'field-trip'
    },
    {
      id: 3,
      name: 'Programming Night',
      clubName: 'Computer Science Club',
      startDate: '2026-11-12T18:30',
      eventType: 'meeting'
    },
    {
      id: 4,
      name: 'Faculty Planning Meeting',
      clubName: 'Engineering Club',
      startDate: '2026-11-24T14:00',
      eventType: 'meeting'
    }
  ];

  ngOnInit(): void {
    this.buildCalendar();
  }

  get monthLabel(): string {
    return this.displayedDate.toLocaleDateString('en-US', {month:'long', year: 'numeric'});
  }

  previousMonth(): void {
    this.displayedDate = new Date(
      this.displayedDate.getFullYear(), this.displayedDate.getMonth() - 1,
      1
    );

    this.buildCalendar();
  }

  nextMonth(): void {
    this.displayedDate = new Date(
      this.displayedDate.getFullYear(), this.displayedDate.getMonth() + 1,
      1
    );

    this.buildCalendar();
  }

  goToToday(): void {
    this.displayedDate = new Date();
    this.buildCalendar();
  }

  private buildCalendar(): void {
    const year = this.displayedDate.getFullYear();
    const month = this.displayedDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    
    const firstDayOffset = firstDayOfMonth.getDay();

    const calendarStart = new Date(year, month, 1 - firstDayOffset);

    const days: CalendarDay[] = [];
    
    for (let i = 0; i < 42; i++) {  
      const date = new Date(calendarStart);
      date.setDate(calendarStart.getDate() + i);

    const dateKey = this.createDateKey(date);

    days.push({date: date, dateKey: dateKey, dayNumber: date.getDate(), isCurrentMonth: date.getMonth() === month,
      events: this.events.filter(event => { const eventDate = new Date(event.startDate); return this.createDateKey(eventDate) === dateKey;})});
    }

  this.calendarDays = days;

  }

  private createDateKey(date: Date): string {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getEventTime(startDate: string): string {
    return new Date(startDate).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
  }
}

