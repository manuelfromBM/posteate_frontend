"use client";

import { useRouter } from "next/navigation";

import { FormAlert, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { authClient } from "./lib/authClient";
import { RESET_PASSWORD_PATH, withEmail } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import { normalizeEmail, validateEmail } from "./lib/validation";

export function ForgotPasswordForm() {
  const router = useRouter();
  const form = useAuthForm({
    initialValues: { email: "" },
    validate: (v) => ({ email: validateEmail(v.email) }),
    submit: (v) => authClient.requestPasswordReset(normalizeEmail(v.email)),
    // The API answers the same whether the account exists or not.
    onSuccess: (v) => router.push(withEmail(RESET_PASSWORD_PATH, normalizeEmail(v.email))),
  });

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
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
        Enviar código
      </SubmitButton>
    </form>
  );
}
