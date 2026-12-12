// Public API of the auth feature. Routes import only from here.
// Front end only for now: forms validate locally and use a simulated client
// (lib/authClient.ts) until the Go `auth` module is available.
export { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from "./AuthPages";
export {
  AUTH_PATHS,
  FORGOT_PASSWORD_PATH,
  LOGIN_PATH,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
} from "./lib/paths";
