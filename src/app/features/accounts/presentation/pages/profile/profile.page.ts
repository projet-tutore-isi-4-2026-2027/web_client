import { Component, OnDestroy, OnInit, effect, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { Locale } from '../../../../../core/i18n/locale';
import { ProfileStore } from '../../../application/state/profile.store';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-profile-page',
  imports: [
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    SelectModule,
    ButtonModule,
    AvatarModule,
    MessageModule,
  ],
  providers: [ProfileStore],
  templateUrl: './profile.page.html',
  styles: `
    .photo {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-bottom: 1.25rem;
      margin-bottom: 1.25rem;
      border-bottom: 1px solid var(--lw-outline);
    }
  `,
})
export class ProfilePage implements OnInit, OnDestroy {
  readonly store = inject(ProfileStore);

  readonly localeOptions: { label: string; value: Locale }[] = [
    { label: 'Français', value: 'fr' },
    { label: 'English', value: 'en' },
  ];

  readonly form = inject(FormBuilder).nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    locale: ['fr' as Locale, [Validators.required]],
  });

  constructor() {
    effect(() => {
      const profile = this.store.profile();
      if (profile) {
        this.form.setValue({
          firstName: profile.firstName ?? '',
          lastName: profile.lastName ?? '',
          locale: profile.locale,
        });
      }
    });
  }

  ngOnInit(): void {
    void this.store.load();
  }

  ngOnDestroy(): void {
    this.store.dispose();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.store.save(this.form.getRawValue());
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      this.store.error.set('La photo dépasse 5 Mo.');
      return;
    }
    void this.store.upload(file);
  }
}
