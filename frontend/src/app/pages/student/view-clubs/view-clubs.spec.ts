import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewClubs } from './view-clubs';

describe('ViewClubs', () => {
  let component: ViewClubs;
  let fixture: ComponentFixture<ViewClubs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewClubs],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewClubs);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('student', { id: 1, grade: 10 });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
