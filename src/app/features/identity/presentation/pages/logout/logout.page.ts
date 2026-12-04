import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { LogoutUseCase } from '../../../application/use-cases/logout.use-case';

/** /auth/logout: closes the session (POST /auth/logout), forgets the tokens, back to the login page. */
@Component({
  selector: 'app-logout-page',
  imports: [ProgressSpinnerModule],
  template: `<div class="lw-auth">
    <p-progress-spinner strokeWidth="3" [style]="{ width: '32px', height: '32px' }" />
  </div>`,
})
export class LogoutPage implements OnInit {
  private readonly logout = inject(LogoutUseCase);
  private readonly router = inject(Router);

  async ngOnInit(): Promise<void> {
    await this.logout.execute();
    await this.router.navigate(['/auth/login']);
  }
}
