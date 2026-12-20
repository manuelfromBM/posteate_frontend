"use client";

import { useRouter } from "next/navigation";

import { FormAlert, PasswordField, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { authClient } from "./lib/authClient";
import { VERIFY_EMAIL_PATH, withEmail } from "./lib/paths";
import { useAuthForm } from "./lib/useAuthForm";
import {
  NEW_PASSWORD_HINT,
  normalizeEmail,
  normalizeUsername,
  validateEmail,
  validateName,
  validateNewPassword,
  validatePasswordConfirmation,
  validateUsername,
} from "./lib/validation";

// The account type picker (person / business / organization, see domain.md)
// is hidden until the API accepts `accountType` on sign-up.
export function RegisterForm() {
  const router = useRouter();
  const form = useAuthForm({
    initialValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      passwordConfirmation: "",
    },
    validate: (v) => ({
      firstName: validateName(v.firstName, "Nombre"),
      lastName: validateName(v.lastName, "Apellido"),
      username: validateUsername(v.username),
      email: validateEmail(v.email),
      password: validateNewPassword(v.password),
      passwordConfirmation: validatePasswordConfirmation(v.password, v.passwordConfirmation),
    }),
    submit: (v) =>
      authClient.signUp({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        username: normalizeUsername(v.username),
        email: normalizeEmail(v.email),
        password: v.password,
        passwordConfirmation: v.passwordConfirmation,
      }),
    // The account exists but is not active until the emailed code is entered.
    onSuccess: (v) => router.push(withEmail(VERIFY_EMAIL_PATH, normalizeEmail(v.email))),
  });

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <FormAlert message={form.formError} />
      <TextField
        label="Nombre"
        autoComplete="given-name"
        placeholder="Juan"
        {...form.field("firstName")}
      />
      <TextField
        label="Apellido"
        autoComplete="family-name"
        placeholder="Pérez"
        {...form.field("lastName")}
      />
      <TextField
        label="Nombre de usuario"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder="juanperez"
        hint="Entre 3 y 50 caracteres: letras sin tilde, números, punto o guion bajo."
        {...form.field("username")}
      />
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="tucorreo@ejemplo.cl"
        hint="Lo usas para ingresar. Nunca se muestra en tus publicaciones."
        {...form.field("email")}
      />
      <PasswordField
        label="Contraseña"
        autoComplete="new-password"
        hint={NEW_PASSWORD_HINT}
        {...form.field("password")}
      />
      <PasswordField
        label="Repite la contraseña"
        autoComplete="new-password"
        {...form.field("passwordConfirmation")}
      />
      <SubmitButton pending={form.pending} pendingLabel="Creando cuenta…">
        Crear cuenta
      </SubmitButton>
    </form>
  );
}
