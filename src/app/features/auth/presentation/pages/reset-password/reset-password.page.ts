import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { ResetPasswordViewModel } from '../../application/reset-password.viewmodel';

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
  templateUrl: '../components/reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  readonly vm = inject(ResetPasswordViewModel);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.vm.initToken(this.route.snapshot.queryParamMap.get('token'));
  }
}