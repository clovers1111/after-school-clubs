import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventRequest } from './event-request';

describe('EventRequest', () => {
  let component: EventRequest;
  let fixture: ComponentFixture<EventRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(EventRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
