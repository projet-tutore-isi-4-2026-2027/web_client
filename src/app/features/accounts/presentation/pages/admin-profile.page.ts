import { Component, effect, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ProfileViewModel } from '../../application/profile.viewmodel';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    CardModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ButtonModule,
    AvatarModule,
    TableModule,
    TagModule
  ],
  providers: [ProfileViewModel],
  templateUrl: '../components/admin-profile.component.html'
})
export class AdminProfileComponent implements OnInit {
  readonly vm = inject(ProfileViewModel);
  private readonly messageService = inject(MessageService);

  localeOptions = [
    { label: 'Français (fr)', value: 'fr' },
    { label: 'English (en)', value: 'en' }
  ];

  constructor() {
    effect(() => {
      const err = this.vm.errorMessage();
      if (err) {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err });
      }
    });

    effect(() => {
      const ok = this.vm.successMessage();
      if (ok) {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: ok });
      }
    });
  }

  ngOnInit(): void {
    void this.vm.loadAll();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    void this.vm.uploadPhoto(file).finally(() => {
      input.value = '';
    });
  }
}