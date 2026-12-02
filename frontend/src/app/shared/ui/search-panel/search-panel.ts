import { Component, computed, effect, input, output, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Button } from '../button/button';
import { FormField } from '../form-field/form-field';
import { createFieldFormGroup, syncFieldControls } from '../request-form/field-controls';
import { RequestField } from '../request-form/request-field';

@Component({
  imports: [Button, FormField, ReactiveFormsModule],
  selector: 'app-search-panel',
  styleUrl: './search-panel.css',
  templateUrl: './search-panel.html',
})
export class SearchPanel<T extends object> {
  readonly searchFields = input.required<readonly RequestField[]>();
  readonly resultsLabel = input.required<string>();
  readonly results = input<readonly T[]>([]);
  readonly searchOnType = input(false);
  /** Property on each result shown in the results dropdown. */
  readonly labelKey = input.required<keyof T & string>();

  readonly searched = output<Record<string, string>>();
  readonly criteriaChanged = output<Record<string, string>>();
  readonly resultSelected = output<T>();

  protected readonly form = createFieldFormGroup();
  protected readonly resultControl = new FormControl('', { nonNullable: true });
  private readonly resultValue = toSignal(this.resultControl.valueChanges, { initialValue: '' });

  protected readonly resultField = computed<RequestField>(() => ({
    key: 'searchResult',
    label: this.resultsLabel(),
    type: 'select',
    placeholder: this.results().length === 0 ? 'Search first' : 'Select an option',
    options: this.results().map((result, index) => ({
      value: String(index),
      label: String(result[this.labelKey()]),
    })),
  }));

  protected readonly selectedResult = computed(() => {
    const value = this.resultValue();
    return value === '' ? null : (this.results()[Number(value)] ?? null);
  });

  constructor() {
    effect(() => syncFieldControls(this.form, this.searchFields()));

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.searchOnType()) {
        this.criteriaChanged.emit(this.form.getRawValue());
      }
    });

    // New results invalidate any earlier pick.
    effect(() => {
      const hasResults = this.results().length > 0;
      untracked(() => {
        this.resultControl.reset();
        if (hasResults) {
          this.resultControl.enable();
        } else {
          this.resultControl.disable();
        }
      });
    });
  }

  protected control(key: string): FormControl<string> {
    return this.form.controls[key];
  }

  protected onSearch(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.searched.emit(this.form.getRawValue());
  }

  protected onSelect(): void {
    const result = this.selectedResult();
    if (result) {
      this.resultSelected.emit(result);
    }
  }
}
