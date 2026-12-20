// Auth client used by the forms. Calls the Go `auth` module (/api/v1/auth)
// and turns its errors into user-facing messages. It never throws: every
// method resolves to an AuthResult.

import { AuthApiError, authRequest, type ApiSession } from "./authApi";
import { clearSession, signOut, startSession } from "./session";

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export interface VerifyEmailInput {
  email: string;
  code: string;
}

export interface ResetPasswordInput {
  email: string;
  code: string;
  newPassword: string;
}

export type AuthResult = { ok: true } | { ok: false; code: string; message: string };

export interface AuthClient {
  signIn(input: SignInInput): Promise<AuthResult>;
  // Creates the account and sends a 6-digit code by email. The user is not
  // signed in until verifyEmail succeeds.
  signUp(input: SignUpInput): Promise<AuthResult>;
  verifyEmail(input: VerifyEmailInput): Promise<AuthResult>;
  // Same response whether the account exists or not.
  resendVerification(email: string): Promise<AuthResult>;
  // Same response whether the account exists or not.
  requestPasswordReset(email: string): Promise<AuthResult>;
  resetPassword(input: ResetPasswordInput): Promise<AuthResult>;
  signOut(): Promise<void>;
}

const GENERIC_ERROR = "No pudimos conectarnos con Posteate. Inténtalo de nuevo en unos minutos.";

// Stable API codes → Chilean Spanish copy. Unknown 4xx codes fall back to the
// API's own message, which is already in Spanish.
const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "El correo o la contraseña no son correctos.",
  EMAIL_NOT_VERIFIED: "Todavía no confirmas tu correo. Ingresa el código que te enviamos.",
  ACCOUNT_ALREADY_EXISTS: "Ya existe una cuenta con ese correo o nombre de usuario.",
  ACCOUNT_TEMPORARILY_LOCKED:
    "Hiciste demasiados intentos fallidos. Espera unos minutos e inténtalo de nuevo.",
  INVALID_OR_EXPIRED_CODE: "El código no es válido o ya venció. Pide uno nuevo.",
  CODE_COOLDOWN: "Ya te enviamos un código hace poco. Espera un minuto para pedir otro.",
  USER_NOT_FOUND: "No encontramos una cuenta con ese correo.",
  VALIDATION_ERROR: "Revisa los datos del formulario.",
  EMAIL_DELIVERY_FAILED: "No pudimos enviar el correo. Inténtalo de nuevo en unos minutos.",
  ORIGIN_NOT_ALLOWED: GENERIC_ERROR,
  AUTH_NOT_CONFIGURED: GENERIC_ERROR,
  INTERNAL_ERROR: GENERIC_ERROR,
  NETWORK_ERROR: GENERIC_ERROR,
};

function toFailure(error: unknown): AuthResult {
  if (!(error instanceof AuthApiError)) {
    return { ok: false, code: "UNKNOWN", message: GENERIC_ERROR };
  }
  const known = ERROR_MESSAGES[error.code];
  if (known) return { ok: false, code: error.code, message: known };
  if (error.status === 429) {
    return {
      ok: false,
      code: error.code,
      message: "Hiciste muchos intentos seguidos. Espera un minuto e inténtalo de nuevo.",
    };
  }
  if (error.status >= 400 && error.status < 500 && !error.code.startsWith("HTTP_")) {
    return { ok: false, code: error.code, message: error.message };
  }
  return { ok: false, code: error.code, message: GENERIC_ERROR };
}

async function run(action: () => Promise<unknown>): Promise<AuthResult> {
  try {
    await action();
    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
}

async function startSessionFrom(path: string, body: unknown) {
  const session = await authRequest<ApiSession>(path, { body });
  if (!session) throw new AuthApiError(500, "EMPTY_RESPONSE", "Empty session response");
  startSession(session);
}

export const authClient: AuthClient = {
  signIn: ({ email, password }) => run(() => startSessionFrom("/login", { email, password })),

  signUp: (input) =>
    run(() =>
      authRequest("/register", {
        body: {
          first_name: input.firstName,
          last_name: input.lastName,
          username: input.username,
          email: input.email,
          password: input.password,
          password_confirmation: input.passwordConfirmation,
        },
      }),
    ),

  verifyEmail: ({ email, code }) => run(() => startSessionFrom("/verify-email", { email, code })),

  resendVerification: (email) =>
    run(() => authRequest("/resend-verification", { body: { email } })),

  requestPasswordReset: (email) => run(() => authRequest("/forgot-password", { body: { email } })),

  // The API revokes the session and clears the refresh cookie on success.
  resetPassword: ({ email, code, newPassword }) =>
    run(async () => {
      await authRequest("/reset-password", { body: { email, code, new_password: newPassword } });
      clearSession();
    }),

  signOut,
};
