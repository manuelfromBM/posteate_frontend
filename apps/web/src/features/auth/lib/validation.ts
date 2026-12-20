// Client-side validation for the auth forms. It mirrors the rules of the Go
// API to give early feedback; the API stays the source of truth.

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 255;
export const CODE_LENGTH = 6;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

// Deliberately loose: one "@" and a dot in the domain. Real checking is the
// verification code sent by email, not a regex.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9_.]{2,49}$/;
const CODE_PATTERN = new RegExp(`^\\d{${CODE_LENGTH}}$`);

export const normalizeEmail = (value: string) => value.trim().toLowerCase();
export const normalizeUsername = (value: string) => value.trim().toLowerCase();
export const normalizeCode = (value: string) => value.replace(/\s+/g, "");

export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Ingresa tu correo.";
  if (email.length > EMAIL_MAX_LENGTH) return "El correo es demasiado largo.";
  if (!EMAIL_PATTERN.test(email)) return "Revisa el correo, parece que tiene un error.";
  return undefined;
}

export function validateLoginPassword(value: string): string | undefined {
  return value ? undefined : "Ingresa tu contraseña.";
}

export function validateNewPassword(value: string): string | undefined {
  if (!value) return "Crea una contraseña.";
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Usa al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Usa como máximo ${PASSWORD_MAX_LENGTH} caracteres.`;
  }
  if (
    !/[a-z]/.test(value) ||
    !/[A-Z]/.test(value) ||
    !/\d/.test(value) ||
    !/[^a-zA-Z0-9]/.test(value)
  ) {
    return "Incluye mayúsculas, minúsculas, números y un símbolo.";
  }
  return undefined;
}

export const NEW_PASSWORD_HINT = `Mínimo ${PASSWORD_MIN_LENGTH} caracteres, con mayúsculas, minúsculas, números y un símbolo.`;

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | undefined {
  if (!confirmation) return "Repite la contraseña.";
  if (password !== confirmation) return "Las contraseñas no coinciden.";
  return undefined;
}

export function validateName(value: string, label: string): string | undefined {
  const name = value.trim();
  if (!name) return `Ingresa tu ${label.toLowerCase()}.`;
  if (name.length > NAME_MAX_LENGTH) return `Usa como máximo ${NAME_MAX_LENGTH} caracteres.`;
  return undefined;
}

export function validateUsername(value: string): string | undefined {
  const username = normalizeUsername(value);
  if (!username) return "Elige un nombre de usuario.";
  if (username.length < 3 || username.length > 50) return "Usa entre 3 y 50 caracteres.";
  if (!USERNAME_PATTERN.test(username)) {
    return "Usa solo letras sin tilde, números, punto o guion bajo, y empieza con letra o número.";
  }
  return undefined;
}

export function validateCode(value: string): string | undefined {
  const code = normalizeCode(value);
  if (!code) return "Ingresa el código que te enviamos.";
  if (!CODE_PATTERN.test(code)) return `El código tiene ${CODE_LENGTH} números.`;
  return undefined;
}

export const hasErrors = <K extends string>(errors: FieldErrors<K>): boolean =>
  Object.values(errors).some(Boolean);
