"use client";

import Link from "next/link";

import { FormAlert, MockNotice, PasswordField, SubmitButton } from "./components/fields";
import styles from "./components/Form.module.css";
import { SuccessState } from "./components/SuccessState";
import { authClient } from "./lib/authClient";
import { LOGIN_PATH } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import {
  PASSWORD_MIN_LENGTH,
  validateNewPassword,
  validatePasswordConfirmation,
} from "./lib/validation";

interface ResetPasswordFormProps {
  // One-time token from the link in the reset email.
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const form = useAuthForm({
    initialValues: { password: "", passwordConfirmation: "" },
    validate: (v) => ({
      password: validateNewPassword(v.password),
      passwordConfirmation: validatePasswordConfirmation(v.password, v.passwordConfirmation),
    }),
    submit: (v) => authClient.resetPassword({ token, password: v.password }),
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
      <MockNotice />
      <FormAlert message={form.formError} />
      <PasswordField
        label="Nueva contraseña"
        autoComplete="new-password"
        hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres, con letras y números.`}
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
