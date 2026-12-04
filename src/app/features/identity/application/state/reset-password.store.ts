import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { PasswordReset } from '../ports/password-reset';
import { ResetPasswordUseCase } from '../use-cases/reset-password.use-case';
import { FormState, INITIAL_FORM_STATE } from './form-state';

export interface ResetPasswordState extends FormState {
  /** The link cannot be used any more (AUTH_INVALID_RESET_TOKEN): offer to ask for a new one. */
  invalidLink: boolean;
}

@Injectable()
export class ResetPasswordStore {
  private readonly resetPassword = inject(ResetPasswordUseCase);
  private readonly state = signal<ResetPasswordState>({
    ...INITIAL_FORM_STATE,
    invalidLink: false,
  });
  readonly value = this.state.asReadonly();

  markLinkInvalid(): void {
    this.state.set({ ...INITIAL_FORM_STATE, invalidLink: true });
  }

  async submit(reset: PasswordReset): Promise<boolean> {
    this.state.set({ ...INITIAL_FORM_STATE, submitting: true, invalidLink: false });
    try {
      await this.resetPassword.execute(reset);
      this.state.set({ ...INITIAL_FORM_STATE, done: true, invalidLink: false });
      return true;
    } catch (error) {
      const apiError = error as ApiError;
      this.state.set({
        ...INITIAL_FORM_STATE,
        error: apiError.message,
        fieldErrors: apiError.fieldErrors ?? {},
        invalidLink:
          apiError.code === 'AUTH_INVALID_RESET_TOKEN' ||
          apiError.fieldErrors?.['token'] !== undefined,
      });
      return false;
    }
  }
}
