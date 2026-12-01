import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { LoginViewModel } from './login.viewmodel';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-login-page',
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
  templateUrl: './login.page.html'
})
export class LoginPage {
  readonly vm = inject(LoginViewModel);
}