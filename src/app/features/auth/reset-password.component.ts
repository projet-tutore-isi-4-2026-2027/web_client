import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { ResetPasswordViewModel } from './reset-password.viewmodel';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    CardModule,
    PasswordModule,
    ButtonModule,
    MessageModule
  ],
  providers: [ResetPasswordViewModel],
  template: `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f4f6f9; padding: 1rem;">
      <p-card header="Nouveau mot de passe" [style]="{ width: '100%', maxWidth: '420px' }">
        @if (!vm.token()) {
          <p-message severity="error" text="Lien de réinitialisation invalide (jeton manquant)." />
          <div style="margin-top: 1rem;">
            <a routerLink="/login">Retour à la connexion</a>
          </div>
        } @else if (vm.isDone()) {
          <p-message severity="success" text="Mot de passe mis à jour. Toutes vos anciennes sessions ont été révoquées." />
          <div style="margin-top: 1rem;">
            <p-button label="Se connecter" routerLink="/login" fluid />
          </div>
        } @else {
          <form (ngSubmit)="vm.submitReset()" style="display: flex; flex-direction: column; gap: 1rem;">
            @if (vm.errorMessage()) {
              <p-message severity="error" [text]="vm.errorMessage()!" />
            }
            <div style="display: flex; flex-direction: column; gap: 0.4rem;">
              <label for="newPwd">Nouveau mot de passe (8 à 128 caractères)</label>
              <p-password
                inputId="newPwd"
                name="newPwd"
                [ngModel]="vm.newPassword()"
                (ngModelChange)="vm.newPassword.set($event)"
                [toggleMask]="true"
                fluid />
            </div>
            <p-button
              type="submit"
              label="Valider le mot de passe"
              [loading]="vm.isSubmitting()"
              [disabled]="vm.newPassword().length < 8 || vm.newPassword().length > 128"
              fluid />
          </form>
        }
      </p-card>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  readonly vm = inject(ResetPasswordViewModel);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.vm.initToken(this.route.snapshot.queryParamMap.get('token'));
  }
}