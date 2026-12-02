import { Component, computed, inject, viewChild } from '@angular/core';
import { RequestForm, StatusMessage } from '../../shared/ui';
import type { RequestField } from '../../shared/ui';
import { AddClubFacade } from './add-club.facade';

@Component({
  imports: [RequestForm, StatusMessage],
  providers: [AddClubFacade],
  selector: 'app-add-club',
  styleUrl: './add-club.css',
  templateUrl: './add-club.html',
})
export class AddClub {
  protected readonly facade = inject(AddClubFacade);
  private readonly requestForm = viewChild.required(RequestForm);

  protected readonly fields = computed<RequestField[]>(() => [
    { key: 'clubName', label: 'Club Name', placeholder: 'Enter club name', required: true, maxLength: 60 },
    {
      key: 'facultyId',
      label: 'Advisor',
      type: 'select',
      placeholder: 'No advisor (optional)',
      options: this.facade.advisorOptions(),
    },
  ]);

  constructor() {
    this.facade.loadAdvisorOptions();
  }

  protected onSubmit(value: Record<string, string>): void {
    this.facade
      .createClub({
        clubName: value['clubName'].trim(),
        facultyId: value['facultyId'] ? Number(value['facultyId']) : null,
      })
      .subscribe(() => this.requestForm().reset());
  }
}
