// Auth routes. Pure constants with no imports, safe for Client Components.
export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const VERIFY_EMAIL_PATH = "/verify-email";
export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const RESET_PASSWORD_PATH = "/reset-password";

export const AUTH_PATHS = [
  LOGIN_PATH,
  REGISTER_PATH,
  VERIFY_EMAIL_PATH,
  FORGOT_PASSWORD_PATH,
  RESET_PASSWORD_PATH,
];

// Carries the email to the next step so the user does not type it twice.
export const withEmail = (path: string, email: string) =>
  `${path}?${new URLSearchParams({ email })}`;
