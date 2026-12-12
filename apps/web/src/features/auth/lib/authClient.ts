// Auth client used by the forms. For now it is a simulation: nothing leaves
// the browser and every call succeeds after a short delay. When the Go `auth`
// module exists, replace `mockAuthClient` with an HTTP implementation of the
// same interface; the forms do not need to change.
//
// TO BE DEFINED (architecture.md): where the web app stores the session token
// (httpOnly cookie or memory). This mock stores nothing.

export type AccountType = "person" | "business" | "organization";

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  accountType: AccountType;
  name: string;
  email: string;
  password: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export type AuthResult = { ok: true } | { ok: false; message: string };

export interface AuthClient {
  signIn(input: SignInInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  // Always "ok" for any well-formed email, so the response never reveals
  // whether an account exists.
  requestPasswordReset(email: string): Promise<AuthResult>;
  resetPassword(input: ResetPasswordInput): Promise<AuthResult>;
}

const SIMULATED_LATENCY_MS = 700;

const simulate = (): Promise<AuthResult> =>
  new Promise((resolve) => setTimeout(() => resolve({ ok: true }), SIMULATED_LATENCY_MS));

export const mockAuthClient: AuthClient = {
  signIn: simulate,
  signUp: simulate,
  requestPasswordReset: simulate,
  resetPassword: simulate,
};

export const authClient: AuthClient = mockAuthClient;
