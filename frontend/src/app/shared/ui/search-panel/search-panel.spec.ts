import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestField } from '../request-form/request-field';
import { SearchPanel } from './search-panel';

interface Club {
  id: number;
  name: string;
}

describe('SearchPanel', () => {
  let component: SearchPanel<Club>;
  let fixture: ComponentFixture<SearchPanel<Club>>;

  const clubs: Club[] = [
    { id: 1, name: 'Chess' },
    { id: 2, name: 'Robotics' },
  ];
  const searchFields: RequestField[] = [
    {
      key: 'year',
      label: 'Search by year',
      type: 'select',
      options: [
        { label: '2026', value: '2026' },
        { label: '2025', value: '2025' },
      ],
      initialValue: '2026',
      required: true,
    },
    { key: 'keyword', label: 'Keyword' },
  ];

  const el = (): HTMLElement => fixture.nativeElement;
  const resultSelect = () => el().querySelector<HTMLSelectElement>('select#searchResult')!;
  const selectButton = () => el().querySelector<HTMLButtonElement>('.select-button')!;
  const search = () => el().querySelector<HTMLButtonElement>('.search-button')!.click();
  const choose = (select: HTMLSelectElement | HTMLInputElement, value: string, event = 'change') => {
    select.value = value;
    select.dispatchEvent(new Event(event));
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(SearchPanel<Club>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('searchFields', searchFields);
    fixture.componentRef.setInput('resultsLabel', 'Club');
    fixture.componentRef.setInput('labelKey', 'name');
    await fixture.whenStable();
  });

  it('renders the parent-supplied search fields and labels', () => {
    expect(el().textContent).toContain('Search by year');
    expect(el().querySelector<HTMLSelectElement>('select#year')!.value).toBe('2026');
    expect(el().querySelector('input#keyword')).toBeTruthy();
    expect(el().textContent).toContain('Club');
  });

  it('emits every search value on Search', () => {
    let criteria: Record<string, string> | undefined;
    component.searched.subscribe((c) => (criteria = c));

    choose(el().querySelector<HTMLSelectElement>('select#year')!, '2025');
    choose(el().querySelector<HTMLInputElement>('input#keyword')!, 'chess', 'input');
    search();

    expect(criteria).toEqual({ year: '2025', keyword: 'chess' });
  });

  it('does not search while a required field is empty', () => {
    let emitted = false;
    component.searched.subscribe(() => (emitted = true));

    choose(el().querySelector<HTMLSelectElement>('select#year')!, '');
    search();

    expect(emitted).toBe(false);
  });

  it('disables the results dropdown and Select until results arrive', () => {
    expect(resultSelect().disabled).toBe(true);
    expect(selectButton().disabled).toBe(true);
  });

  it('emits the chosen result on Select', async () => {
    fixture.componentRef.setInput('results', clubs);
    await fixture.whenStable();
    let selected: Club | undefined;
    component.resultSelected.subscribe((c) => (selected = c));

    choose(resultSelect(), '1');
    await fixture.whenStable();
    selectButton().click();

    expect(resultSelect().options[2].textContent?.trim()).toBe('Robotics');
    expect(selected).toBe(clubs[1]);
  });

  it('clears the chosen result when new results arrive', async () => {
    fixture.componentRef.setInput('results', clubs);
    await fixture.whenStable();
    choose(resultSelect(), '0');
    await fixture.whenStable();

    fixture.componentRef.setInput('results', [...clubs]);
    await fixture.whenStable();

    expect(resultSelect().value).toBe('');
    expect(selectButton().disabled).toBe(true);
  });
});
