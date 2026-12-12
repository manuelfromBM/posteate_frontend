"use client";

import Link from "next/link";

import { FEED_PATH } from "@/features/feed/lib/feedState";

import { FormAlert, MockNotice, PasswordField, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { SuccessState } from "./components/SuccessState";
import { authClient } from "./lib/authClient";
import { FORGOT_PASSWORD_PATH } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import { validateEmail, validateLoginPassword } from "./lib/validation";

export function LoginForm() {
  const form = useAuthForm({
    initialValues: { email: "", password: "" },
    validate: (v) => ({
      email: validateEmail(v.email),
      password: validateLoginPassword(v.password),
    }),
    submit: (v) => authClient.signIn({ email: v.email.trim(), password: v.password }),
  });

  if (form.succeeded) {
    return (
      <SuccessState
        actions={
          <Link href={FEED_PATH} className={styles.primaryLink}>
            Ir al inicio
          </Link>
        }
      >
        ¡Hola de nuevo! Ingresaste como <strong>{form.values.email.trim()}</strong>.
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
      <PasswordField
        label="Contraseña"
        autoComplete="current-password"
        labelAction={
          <Link href={FORGOT_PASSWORD_PATH} className={styles.inlineLink}>
            ¿Olvidaste tu contraseña?
          </Link>
        }
        {...form.field("password")}
      />
      <SubmitButton pending={form.pending} pendingLabel="Ingresando…">
        Ingresar
      </SubmitButton>
    </form>
  );
}
