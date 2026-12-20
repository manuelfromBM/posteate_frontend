"use client";

import Link from "next/link";

import { FormAlert, PasswordField, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { SuccessState } from "./components/SuccessState";
import { authClient } from "./lib/authClient";
import { FORGOT_PASSWORD_PATH, LOGIN_PATH } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import {
  CODE_LENGTH,
  NEW_PASSWORD_HINT,
  normalizeCode,
  normalizeEmail,
  validateCode,
  validateEmail,
  validateNewPassword,
  validatePasswordConfirmation,
} from "./lib/validation";

interface ResetPasswordFormProps {
  // From ?email=, set by the forgot password screen.
  initialEmail: string;
}

export function ResetPasswordForm({ initialEmail }: ResetPasswordFormProps) {
  const form = useAuthForm({
    initialValues: { email: initialEmail, code: "", password: "", passwordConfirmation: "" },
    validate: (v) => ({
      email: validateEmail(v.email),
      code: validateCode(v.code),
      password: validateNewPassword(v.password),
      passwordConfirmation: validatePasswordConfirmation(v.password, v.passwordConfirmation),
    }),
    submit: (v) =>
      authClient.resetPassword({
        email: normalizeEmail(v.email),
        code: normalizeCode(v.code),
        newPassword: v.password,
      }),
  });

  if (form.succeeded) {
    return (
      <SuccessState
        actions={
          <Link href={LOGIN_PATH} className={styles.primaryLink}>
            Ingresar
          </Link>
        }
      >
        Tu contraseña se cambió. Ya puedes ingresar con la nueva.
      </SuccessState>
    );
  }

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <FormAlert
        message={form.formError}
        action={
          form.formErrorCode === "INVALID_OR_EXPIRED_CODE" ? (
            <Link href={FORGOT_PASSWORD_PATH} className={styles.inlineLink}>
              Pedir otro código
            </Link>
          ) : undefined
        }
      />
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="tucorreo@ejemplo.cl"
        {...form.field("email")}
      />
      <TextField
        label="Código"
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={CODE_LENGTH}
        placeholder="123456"
        hint={`Te lo enviamos por correo. Son ${CODE_LENGTH} números y vencen en 10 minutos.`}
        {...form.field("code")}
      />
      <PasswordField
        label="Nueva contraseña"
        autoComplete="new-password"
        hint={NEW_PASSWORD_HINT}
        {...form.field("password")}
      />
      <PasswordField
        label="Repite la contraseña"
        autoComplete="new-password"
        {...form.field("passwordConfirmation")}
      />
      <SubmitButton pending={form.pending} pendingLabel="Guardando…">
        Guardar contraseña
      </SubmitButton>
    </form>
  );
}
