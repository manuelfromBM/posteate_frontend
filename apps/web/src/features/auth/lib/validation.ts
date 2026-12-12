// Client-side validation for the auth forms. It only improves the UX: the Go
// API stays the source of truth and must validate everything again.

export const PASSWORD_MIN_LENGTH = 8;
export const NAME_MAX_LENGTH = 80;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

// Deliberately loose: one "@" and a dot in the domain. Real checking is the
// confirmation email, not a regex.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Ingresa tu correo.";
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
  if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) {
    return "Combina letras y números.";
  }
  return undefined;
}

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
  if (!name) return `Ingresa ${label.toLowerCase()}.`;
  if (name.length < 2) return "Es muy corto.";
  if (name.length > NAME_MAX_LENGTH) return `Usa como máximo ${NAME_MAX_LENGTH} caracteres.`;
  return undefined;
}

export const hasErrors = <K extends string>(errors: FieldErrors<K>): boolean =>
  Object.values(errors).some(Boolean);
