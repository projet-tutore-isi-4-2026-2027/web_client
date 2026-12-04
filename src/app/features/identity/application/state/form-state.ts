/** State shared by the forms of the context. */
export interface FormState {
  submitting: boolean;
  error: string | null;
  fieldErrors: Readonly<Record<string, string>>;
  done: boolean;
}

export const INITIAL_FORM_STATE: FormState = {
  submitting: false,
  error: null,
  fieldErrors: {},
  done: false,
};
