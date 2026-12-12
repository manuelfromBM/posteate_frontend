"use client";

import Link from "next/link";

import { FormAlert, MockNotice, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { SuccessState } from "./components/SuccessState";
import { authClient } from "./lib/authClient";
import { LOGIN_PATH, RESET_PASSWORD_PATH } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import { validateEmail } from "./lib/validation";

export function ForgotPasswordForm() {
  const form = useAuthForm({
    initialValues: { email: "" },
    validate: (v) => ({ email: validateEmail(v.email) }),
    submit: (v) => authClient.requestPasswordReset(v.email.trim()),
  });

  if (form.succeeded) {
    return (
      <SuccessState
        actions={
          <>
            <Link href={LOGIN_PATH} className={styles.primaryLink}>
              Volver a ingresar
            </Link>
            {/* Mock only: lets you try the next step without a real email. */}
            <Link href={`${RESET_PASSWORD_PATH}?token=demo`} className={styles.secondaryButton}>
              Probar enlace del correo
            </Link>
          </>
        }
      >
        Si existe una cuenta con <strong>{form.values.email.trim()}</strong>, te enviamos un correo
        con un enlace para crear una nueva contraseña. Revisa también la carpeta de spam.
      </SuccessState>
    );
  }

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <MockNotice />
      <FormAlert message={form.formError} />
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="tucorreo@ejemplo.cl"
        {...form.field("email")}
      />
      <SubmitButton pending={form.pending} pendingLabel="Enviando…">
        Enviar enlace
      </SubmitButton>
    </form>
  );
}
