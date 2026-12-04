import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { AccountProfile } from '../ports/account-profile';
import { ProfileUpdate } from '../ports/profile-update';
import { DeleteMyPhotoUseCase } from '../use-cases/delete-my-photo.use-case';
import { GetMyProfileUseCase } from '../use-cases/get-my-profile.use-case';
import { LoadPhotoUseCase } from '../use-cases/load-photo.use-case';
import { UpdateMyProfileUseCase } from '../use-cases/update-my-profile.use-case';
import { UploadMyPhotoUseCase } from '../use-cases/upload-my-photo.use-case';

/** State of "my profile" (signals). Provided by the page. */
@Injectable()
export class ProfileStore {
  private readonly getMyProfile = inject(GetMyProfileUseCase);
  private readonly updateMyProfile = inject(UpdateMyProfileUseCase);
  private readonly uploadMyPhoto = inject(UploadMyPhotoUseCase);
  private readonly deleteMyPhoto = inject(DeleteMyPhotoUseCase);
  private readonly loadPhoto = inject(LoadPhotoUseCase);
  private readonly localeService = inject(LocaleService);

  readonly profile = signal<AccountProfile | null>(null);
  readonly photoUrl = signal<string | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly error = signal<string | null>(null);
  readonly fieldErrors = signal<Readonly<Record<string, string>>>({});
  readonly success = signal<string | null>(null);

  async load(): Promise<void> {
    this.loading.set(true);
    await this.run(async () => this.apply(await this.getMyProfile.execute()));
    this.loading.set(false);
  }

  async save(update: ProfileUpdate): Promise<void> {
    const current = this.profile();
    if (!current) return;
    this.saving.set(true);
    await this.run(async () => {
      const updated = await this.updateMyProfile.execute(update, current.version);
      this.localeService.setLocale(updated.locale);
      await this.apply(updated);
      this.success.set('Vos informations ont été enregistrées.');
    });
    this.saving.set(false);
  }

  async upload(file: File): Promise<void> {
    this.uploading.set(true);
    await this.run(async () => {
      await this.apply(await this.uploadMyPhoto.execute(file));
      this.success.set('Votre photo a été enregistrée.');
    });
    this.uploading.set(false);
  }

  async removePhoto(): Promise<void> {
    this.uploading.set(true);
    await this.run(async () => {
      await this.apply(await this.deleteMyPhoto.execute());
      this.success.set('Votre photo a été retirée.');
    });
    this.uploading.set(false);
  }

  /** Frees the object URL of the photo (page destroyed). */
  dispose(): void {
    this.replacePhotoUrl(null);
  }

  private async apply(profile: AccountProfile): Promise<void> {
    this.profile.set(profile);
    this.replacePhotoUrl(
      profile.photoPath ? await this.loadPhoto.execute(profile.photoPath).catch(() => null) : null,
    );
  }

  private replacePhotoUrl(url: string | null): void {
    const previous = this.photoUrl();
    if (previous) URL.revokeObjectURL(previous);
    this.photoUrl.set(url);
  }

  private async run(work: () => Promise<void>): Promise<void> {
    this.error.set(null);
    this.fieldErrors.set({});
    this.success.set(null);
    try {
      await work();
    } catch (error) {
      const apiError = error as ApiError;
      this.error.set(apiError.message);
      this.fieldErrors.set(apiError.fieldErrors ?? {});
    }
  }
}
