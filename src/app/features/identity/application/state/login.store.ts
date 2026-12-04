import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { AdminCredentials } from '../ports/admin-credentials';
import { LoginAdminUseCase } from '../use-cases/login-admin.use-case';
import { FormState, INITIAL_FORM_STATE } from './form-state';

/** State of the login page (signals). Provided by the page. */
@Injectable()
export class LoginStore {
  private readonly loginAdmin = inject(LoginAdminUseCase);
  private readonly state = signal<FormState>(INITIAL_FORM_STATE);
  readonly value = this.state.asReadonly();

  /** @returns true when the administrator is connected. */
  async login(credentials: AdminCredentials): Promise<boolean> {
    this.state.set({ ...INITIAL_FORM_STATE, submitting: true });
    try {
      await this.loginAdmin.execute(credentials);
      this.state.set({ ...INITIAL_FORM_STATE, done: true });
      return true;
    } catch (error) {
      const apiError = error as ApiError;
      this.state.set({
        ...INITIAL_FORM_STATE,
        error: apiError.message,
        fieldErrors: apiError.fieldErrors ?? {},
      });
      return false;
    }
  }
}
