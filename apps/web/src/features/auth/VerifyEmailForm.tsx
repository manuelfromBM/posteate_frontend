"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FEED_PATH } from "@/features/feed/lib/feedState";

import { FormAlert, FormNotice, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { authClient } from "./lib/authClient";
import { useAuthForm } from "./lib/useAuthForm";
import {
  CODE_LENGTH,
  normalizeCode,
  normalizeEmail,
  validateCode,
  validateEmail,
} from "./lib/validation";

interface VerifyEmailFormProps {
  // From ?email=, set by the register and login screens.
  initialEmail: string;
}

export function VerifyEmailForm({ initialEmail }: VerifyEmailFormProps) {
  const router = useRouter();
  const [resend, setResend] = useState<{ pending: boolean; notice?: string; error?: string }>({
    pending: false,
  });

  const form = useAuthForm({
    initialValues: { email: initialEmail, code: "" },
    validate: (v) => ({ email: validateEmail(v.email), code: validateCode(v.code) }),
    submit: (v) =>
      authClient.verifyEmail({ email: normalizeEmail(v.email), code: normalizeCode(v.code) }),
    // Verifying signs the user in.
    onSuccess: () => router.replace(FEED_PATH),
  });

  const onResend = async () => {
    const emailError = validateEmail(form.values.email);
    if (emailError) {
      setResend({ pending: false, error: emailError });
      return;
    }
    setResend({ pending: true });
    const result = await authClient.resendVerification(normalizeEmail(form.values.email));
    setResend(
      result.ok
        ? {
            pending: false,
            notice: "Si el correo tiene una cuenta pendiente, te enviamos un código nuevo.",
          }
        : { pending: false, error: result.message },
    );
  };

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <FormAlert message={form.formError ?? resend.error} />
      <FormNotice message={resend.notice} />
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
        hint={`Son ${CODE_LENGTH} números y vencen en 10 minutos.`}
        {...form.field("code")}
      />
      <SubmitButton pending={form.pending} pendingLabel="Confirmando…">
        Confirmar correo
      </SubmitButton>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onResend}
          disabled={resend.pending}
          aria-busy={resend.pending}
        >
          {resend.pending ? "Enviando…" : "Enviar un código nuevo"}
        </button>
      </div>
    </form>
  );
}
