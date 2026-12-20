// Public API of the auth feature. Routes and other features import only from here.
// Talks to the Go `auth` module (/api/v1/auth) from the browser through the
// same-origin proxy in next.config.js. See lib/session.ts for token handling.
export {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from "./AuthPages";
export {
  AUTH_PATHS,
  FORGOT_PASSWORD_PATH,
  LOGIN_PATH,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
  VERIFY_EMAIL_PATH,
} from "./lib/paths";
export {
  getAccessToken,
  signOut,
  useSession,
  type SessionState,
  type SessionUser,
} from "./lib/session";
