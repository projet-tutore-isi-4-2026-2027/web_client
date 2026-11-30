import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { DialogModule } from 'primeng/dialog';
import { LoginViewModel } from './login.viewmodel';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
    DialogModule
  ],
  providers: [LoginViewModel],
  template: `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f4f6f9; padding: 1rem;">
      <p-card [style]="{ width: '100%', maxWidth: '420px' }">
        <ng-template #title>
          <div style="text-align: center;">
            <i class="pi pi-shield" style="font-size: 2rem; color: var(--p-primary-color);"></i>
            <h2 style="margin: 0.5rem 0 0;">LightWay Cameroon</h2>
            <p style="margin: 0.25rem 0 0; font-size: 0.9rem; font-weight: normal; color: #64748b;">
              Espace d'administration
            </p>
          </div>
        </ng-template>

        <form (ngSubmit)="vm.submitLogin()" style="display: flex; flex-direction: column; gap: 1.25rem; margin-top: 1rem;">
          @if (vm.errorMessage()) {
            <p-message severity="error" [text]="vm.errorMessage()!" />
          }

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label for="email" style="font-weight: 600; font-size: 0.9rem;">Adresse e-mail</label>
            <input
              pInputText
              id="email"
              name="email"
              type="email"
              [ngModel]="vm.email()"
              (ngModelChange)="vm.email.set($event)"
              placeholder="admin@lightway.cm"
              required
              fluid />
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <label for="password" style="font-weight: 600; font-size: 0.9rem;">Mot de passe</label>
              <a
                href="javascript:void(0)"
                (click)="vm.openResetDialog()"
                style="font-size: 0.82rem; color: var(--p-primary-color); text-decoration: none;">
                Mot de passe oublié ?
              </a>
            </div>
            <p-password
              inputId="password"
              name="password"
              [ngModel]="vm.password()"
              (ngModelChange)="vm.password.set($event)"
              [feedback]="false"
              [toggleMask]="true"
              placeholder="••••••••"
              required
              fluid />
          </div>

          <p-button
            type="submit"
            label="Se connecter"
            icon="pi pi-sign-in"
            [loading]="vm.isSubmitting()"
            [disabled]="!vm.email().trim() || !vm.password()"
            fluid />
        </form>
      </p-card>
    </div>

    <!-- Modale Mot de passe oublié (POST /api/v1/auth/password-reset-requests) -->
    <p-dialog
      header="Réinitialiser le mot de passe"
      [visible]="vm.resetDialogVisible()"
      (visibleChange)="vm.resetDialogVisible.set($event)"
      [modal]="true"
      [style]="{ width: '400px' }">
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        @if (vm.resetSuccessMessage()) {
          <p-message
            severity="success"
            [text]="vm.resetSuccessMessage()!" />
        } @else {
          @if (vm.resetErrorMessage()) {
            <p-message severity="error" [text]="vm.resetErrorMessage()!" />
          }
          <p style="margin: 0; font-size: 0.9rem; color: #475569;">
            Saisissez votre adresse e-mail administrateur pour recevoir un lien de réinitialisation.
          </p>
          <input
            pInputText
            type="email"
            [ngModel]="vm.resetEmail()"
            (ngModelChange)="vm.resetEmail.set($event)"
            placeholder="admin@lightway.cm"
            fluid />
        }
      </div>
      <ng-template #footer>
        <p-button label="Fermer" severity="secondary" (onClick)="vm.closeResetDialog()" />
        @if (!vm.resetSuccessMessage()) {
          <p-button
            label="Envoyer le lien"
            [loading]="vm.isSendingReset()"
            [disabled]="!vm.resetEmail().trim()"
            (onClick)="vm.submitPasswordResetRequest()" />
        }
      </ng-template>
    </p-dialog>
  `
})
export class LoginComponent {
  readonly vm = inject(LoginViewModel);
}