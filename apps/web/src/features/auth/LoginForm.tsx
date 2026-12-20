"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { FEED_PATH } from "@/features/feed/lib/feedState";

import { FormAlert, PasswordField, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { authClient } from "./lib/authClient";
import { FORGOT_PASSWORD_PATH, VERIFY_EMAIL_PATH, withEmail } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import { normalizeEmail, validateEmail, validateLoginPassword } from "./lib/validation";

export function LoginForm() {
  const router = useRouter();
  const form = useAuthForm({
    initialValues: { email: "", password: "" },
    validate: (v) => ({
      email: validateEmail(v.email),
      password: validateLoginPassword(v.password),
    }),
    submit: (v) => authClient.signIn({ email: normalizeEmail(v.email), password: v.password }),
    onSuccess: () => router.replace(FEED_PATH),
  });

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <FormAlert
        message={form.formError}
        action={
          form.formErrorCode === "EMAIL_NOT_VERIFIED" ? (
            <Link
              href={withEmail(VERIFY_EMAIL_PATH, normalizeEmail(form.values.email))}
              className={styles.inlineLink}
            >
              Confirmar mi correo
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
