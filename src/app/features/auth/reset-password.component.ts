import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/auth/auth.service';
import { mapApiErrorMessage } from '../../core/auth/auth.models';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CardModule, PasswordModule, ButtonModule, MessageModule],
  template: `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f4f6f9; padding: 1rem;">
      <p-card header="Nouveau mot de passe" [style]="{ width: '100%', maxWidth: '420px' }">
        @if (!token) {
          <p-message severity="error" text="Lien de réinitialisation invalide (jeton manquant)." />
          <div style="margin-top: 1rem;">
            <a routerLink="/login">Retour à la connexion</a>
          </div>
        } @else if (done()) {
          <p-message severity="success" text="Mot de passe mis à jour. Toutes vos anciennes sessions ont été révoquées." />
          <div style="margin-top: 1rem;">
            <p-button label="Se connecter" routerLink="/login" fluid />
          </div>
        } @else {
          <form (ngSubmit)="onReset()" style="display: flex; flex-direction: column; gap: 1rem;">
            @if (error()) {
              <p-message severity="error" [text]="error()!" />
            }
            <div style="display: flex; flex-direction: column; gap: 0.4rem;">
              <label for="newPwd">Nouveau mot de passe (8 à 128 caractères)</label>
              <p-password inputId="newPwd" name="newPwd" [(ngModel)]="newPassword" [toggleMask]="true" fluid />
            </div>
            <p-button
              type="submit"
              label="Valider le mot de passe"
              [loading]="loading()"
              [disabled]="newPassword.length < 8 || newPassword.length > 128"
              fluid />
          </form>
        }
      </p-card>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  token = '';
  newPassword = '';
  loading = signal(false);
  done = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  onReset(): void {
    this.loading.set(true);
    this.error.set(null);

    this.authService.confirmPasswordReset(this.token, this.newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.done.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(mapApiErrorMessage(err));
      }
    });
  }
}