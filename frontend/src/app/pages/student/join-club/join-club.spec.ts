import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JoinClub } from './join-club';

describe('JoinClub', () => {
  let component: JoinClub;
  let fixture: ComponentFixture<JoinClub>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinClub],
    }).compileComponents();

    fixture = TestBed.createComponent(JoinClub);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('student', { id: 1, grade: 10 });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
