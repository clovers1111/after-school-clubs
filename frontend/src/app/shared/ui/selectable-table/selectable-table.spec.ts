import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectableTable } from './selectable-table';
import { TableColumn } from './table-column';

interface Club {
  id: number;
  name: string;
  room: string;
}

describe('SelectableTable', () => {
  let component: SelectableTable<Club>;
  let fixture: ComponentFixture<SelectableTable<Club>>;

  const columns: TableColumn<Club>[] = [
    { key: 'name', header: 'Club' },
    { key: 'room', header: 'Room' },
  ];
  const rows: Club[] = [
    { id: 1, name: 'Chess', room: 'A101' },
    { id: 2, name: 'Robotics', room: 'B202' },
  ];

  const bodyRows = (): HTMLTableRowElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectableTable],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectableTable<Club>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', rows);
    await fixture.whenStable();
  });

  it('renders headers and the column values of each row', () => {
    const headers = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('th')).map((th) =>
      th.textContent?.trim(),
    );
    expect(headers).toEqual(['Club', 'Room']);

    const cells = Array.from<HTMLElement>(bodyRows()[1].querySelectorAll('td')).map((td) =>
      td.textContent?.trim(),
    );
    expect(cells).toEqual(['Robotics', 'B202']);
  });

  it('shows the empty message when there are no rows', async () => {
    fixture.componentRef.setInput('rows', []);
    await fixture.whenStable();

    expect(bodyRows()[0].textContent?.trim()).toBe('No records found');
  });

  it('ignores clicks when not selectable', async () => {
    let emitted = false;
    component.selectionChange.subscribe(() => (emitted = true));

    bodyRows()[0].click();
    await fixture.whenStable();

    expect(emitted).toBe(false);
    expect(bodyRows()[0].classList).not.toContain('selected');
  });

  it('toggles selection and emits the selected rows when selectable', async () => {
    fixture.componentRef.setInput('selectable', true);
    await fixture.whenStable();
    let selection: Club[] = [];
    component.selectionChange.subscribe((s) => (selection = s));

    bodyRows()[1].click();
    bodyRows()[0].click();
    await fixture.whenStable();
    expect(selection).toEqual([rows[0], rows[1]]);
    expect(bodyRows()[0].classList).toContain('selected');

    bodyRows()[1].click();
    await fixture.whenStable();
    expect(selection).toEqual([rows[0]]);
    expect(bodyRows()[1].classList).not.toContain('selected');
  });

  it('clears selection when new rows arrive', async () => {
    fixture.componentRef.setInput('selectable', true);
    await fixture.whenStable();
    bodyRows()[0].click();
    await fixture.whenStable();

    fixture.componentRef.setInput('rows', [...rows]);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('tr.selected').length).toBe(0);
  });
});
