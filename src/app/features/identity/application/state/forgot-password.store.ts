import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { RequestPasswordResetUseCase } from '../use-cases/request-password-reset.use-case';
import { FormState, INITIAL_FORM_STATE } from './form-state';

@Injectable()
export class ForgotPasswordStore {
  private readonly requestReset = inject(RequestPasswordResetUseCase);
  private readonly state = signal<FormState>(INITIAL_FORM_STATE);
  readonly value = this.state.asReadonly();

  async submit(email: string): Promise<void> {
    this.state.set({ ...INITIAL_FORM_STATE, submitting: true });
    try {
      await this.requestReset.execute(email);
      this.state.set({ ...INITIAL_FORM_STATE, done: true });
    } catch (error) {
      const apiError = error as ApiError;
      this.state.set({
        ...INITIAL_FORM_STATE,
        error: apiError.message,
        fieldErrors: apiError.fieldErrors ?? {},
      });
    }
  }
}
