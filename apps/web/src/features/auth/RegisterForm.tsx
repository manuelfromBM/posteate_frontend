"use client";

import Link from "next/link";

import { FEED_PATH } from "@/features/feed/lib/feedState";

import { FormAlert, MockNotice, PasswordField, SubmitButton, TextField } from "./components/fields";
import styles from "./components/Form.module.css";
import { SuccessState } from "./components/SuccessState";
import { authClient, type AccountType } from "./lib/authClient";
import { useAuthForm } from "./lib/useAuthForm";
import {
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateName,
  validateNewPassword,
  validatePasswordConfirmation,
} from "./lib/validation";

// Each account type is independent and has its own login (see domain.md).
const ACCOUNT_TYPES: {
  value: AccountType;
  label: string;
  nameLabel: string;
  placeholder: string;
}[] = [
  { value: "person", label: "Persona", nameLabel: "Nombre y apellido", placeholder: "Juan Pérez" },
  {
    value: "business",
    label: "Negocio",
    nameLabel: "Nombre del negocio",
    placeholder: "Ferretería Juan",
  },
  {
    value: "organization",
    label: "Organización",
    nameLabel: "Nombre de la organización",
    placeholder: "Junta de vecinos Villa Los Aromos",
  },
];

const isAccountType = (value: string): value is AccountType =>
  ACCOUNT_TYPES.some((type) => type.value === value);

export function RegisterForm() {
  const form = useAuthForm({
    initialValues: {
      accountType: "person",
      name: "",
      email: "",
      password: "",
      passwordConfirmation: "",
    },
    validate: (v) => ({
      name: validateName(v.name, accountTypeOf(v.accountType).nameLabel),
      email: validateEmail(v.email),
      password: validateNewPassword(v.password),
      passwordConfirmation: validatePasswordConfirmation(v.password, v.passwordConfirmation),
    }),
    submit: (v) =>
      authClient.signUp({
        accountType: isAccountType(v.accountType) ? v.accountType : "person",
        name: v.name.trim(),
        email: v.email.trim(),
        password: v.password,
      }),
  });

  const selected = accountTypeOf(form.values.accountType);

  if (form.succeeded) {
    return (
      <SuccessState
        actions={
          <Link href={FEED_PATH} className={styles.primaryLink}>
            Ir al inicio
          </Link>
        }
      >
        ¡Listo, <strong>{form.values.name.trim()}</strong>! Creamos tu cuenta. Te enviamos un correo
        a <strong>{form.values.email.trim()}</strong> para confirmarla.
      </SuccessState>
    );
  }

  return (
    <form className={styles.form} onSubmit={form.onSubmit} noValidate>
      <MockNotice />
      <FormAlert message={form.formError} />

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Tipo de cuenta</legend>
        <div className={styles.segmented}>
          {ACCOUNT_TYPES.map((type) => (
            <label key={type.value} className={styles.segment}>
              <input
                type="radio"
                name="accountType"
                value={type.value}
                className={styles.segmentInput}
                checked={form.values.accountType === type.value}
                onChange={() => form.setValue("accountType", type.value)}
              />
              <span className={styles.segmentLabel}>{type.label}</span>
            </label>
          ))}
        </div>
        <p className={styles.hint}>
          Cada tipo de cuenta es independiente. Un negocio tiene su propia cuenta.
        </p>
      </fieldset>

      <TextField
        label={selected.nameLabel}
        autoComplete={selected.value === "person" ? "name" : "organization"}
        placeholder={selected.placeholder}
        {...form.field("name")}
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
        hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres, con letras y números.`}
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

function accountTypeOf(value: string) {
  return ACCOUNT_TYPES.find((type) => type.value === value) ?? ACCOUNT_TYPES[0]!;
}
