import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AccountProfile } from '../../core/models/account.model';
import { LocaleCode } from '../../core/models/auth.model';
import { NormalizedApiError } from '../../core/models/error.model';
import { SessionItem } from '../../core/models/identity.model';
import { AccountService } from '../../core/services/account.service';
import { AuthService } from '../../core/services/auth.service';
import { IdentityService } from '../../core/services/identity.service';

@Injectable()
export class ProfileViewModel {
  private readonly accountService = inject(AccountService);
  private readonly identityService = inject(IdentityService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Profil (accounts :8082)
  readonly profile = signal<AccountProfile | null>(null);
  readonly firstName = signal('');
  readonly lastName = signal('');
  readonly locale = signal<LocaleCode>('fr');

  // Mot de passe (identity :8081)
  readonly currentPassword = signal('');
  readonly newPassword = signal('');

  // Sessions actives (identity :8081)
  readonly sessions = signal<SessionItem[]>([]);

  // États UI
  readonly isLoadingSessions = signal(false);
  readonly isSavingProfile = signal(false);
  readonly isUploadingPhoto = signal(false);
  readonly isChangingPassword = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  async loadAll(): Promise<void> {
    this.isLoadingSessions.set(true);
    this.errorMessage.set(null);

    try {
      const [profileData, sessionsData] = await Promise.all([
        this.accountService.getMyProfile(),
        this.identityService.getMySessions()
      ]);

      this.profile.set(profileData);
      this.firstName.set(profileData.firstName ?? '');
      this.lastName.set(profileData.lastName ?? '');
      this.locale.set(profileData.locale || 'fr');
      this.sessions.set(sessionsData.items);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de charger les informations du profil.');
    } finally {
      this.isLoadingSessions.set(false);
    }
  }

  async saveProfile(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const fName = this.firstName().trim();
    const lName = this.lastName().trim();
    if (!fName || !lName) {
      this.errorMessage.set('Le prénom et le nom sont obligatoires.');
      return;
    }

    this.isSavingProfile.set(true);
    try {
      const updated = await this.accountService.updateMyProfile(
        { firstName: fName, lastName: lName, locale: this.locale() },
        this.profile()?.version
      );
      this.profile.set(updated);
      this.authService.setLocale(updated.locale);
      this.successMessage.set('Vos informations personnelles ont été enregistrées.');
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Erreur lors de la mise à jour du profil.');
    } finally {
      this.isSavingProfile.set(false);
    }
  }

  async uploadPhoto(file: File): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage.set('La photo dépasse la taille maximale autorisée de 5 Mo.');
      return;
    }

    this.isUploadingPhoto.set(true);
    try {
      const updated = await this.accountService.uploadMyPhoto(file);
      this.profile.set(updated);
      this.successMessage.set('Votre photo de profil a été enregistrée.');
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec du téléversement de la photo.');
    } finally {
      this.isUploadingPhoto.set(false);
    }
  }

  async deletePhoto(): Promise<void> {
    this.isUploadingPhoto.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const updated = await this.accountService.deleteMyPhoto();
      this.profile.set(updated);
      this.successMessage.set('Votre avatar a été retiré.');
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de supprimer la photo.');
    } finally {
      this.isUploadingPhoto.set(false);
    }
  }

  async changePassword(): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const cur = this.currentPassword();
    const next = this.newPassword();

    if (!cur || next.length < 8 || next.length > 128) {
      this.errorMessage.set('Vérifiez le mot de passe actuel et saisissez un nouveau mot de passe (8 à 128 caractères).');
      return;
    }

    this.isChangingPassword.set(true);
    try {
      await this.identityService.changeMyPassword({ currentPassword: cur, newPassword: next });
      this.currentPassword.set('');
      this.newPassword.set('');
      this.successMessage.set('Votre nouveau mot de passe est actif. Les autres sessions ont été révoquées.');
      const sessionsData = await this.identityService.getMySessions();
      this.sessions.set(sessionsData.items);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec du changement de mot de passe.');
    } finally {
      this.isChangingPassword.set(false);
    }
  }

  async revokeSession(sessionId: string): Promise<void> {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      await this.identityService.revokeSession(sessionId);
      this.sessions.update((list) => list.filter((s) => s.id !== sessionId));
      this.successMessage.set('L’appareil sélectionné a été déconnecté.');
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de révoquer cette session.');
    }
  }

  async revokeAllSessions(): Promise<void> {
    this.errorMessage.set(null);
    try {
      await this.identityService.revokeAllSessions();
      this.authService.clearSession();
      await this.router.navigate(['/login']);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de déconnecter tous les appareils.');
    }
  }

  resolvePhoto(photoUrl: string | null | undefined): string | null {
    return this.accountService.resolvePhotoUrl(photoUrl);
  }
}