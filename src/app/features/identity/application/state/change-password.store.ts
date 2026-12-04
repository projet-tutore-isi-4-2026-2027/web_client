import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { PasswordChange } from '../ports/password-change';
import { ChangePasswordUseCase } from '../use-cases/change-password.use-case';
import { FormState, INITIAL_FORM_STATE } from './form-state';

@Injectable()
export class ChangePasswordStore {
  private readonly changePassword = inject(ChangePasswordUseCase);
  private readonly state = signal<FormState>(INITIAL_FORM_STATE);
  readonly value = this.state.asReadonly();

  async submit(change: PasswordChange): Promise<boolean> {
    this.state.set({ ...INITIAL_FORM_STATE, submitting: true });
    try {
      await this.changePassword.execute(change);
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
