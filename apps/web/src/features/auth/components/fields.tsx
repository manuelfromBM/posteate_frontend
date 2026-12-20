"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

import { EyeIcon, EyeOffIcon } from "@/shared/ui/icons";

import styles from "./Form.module.css";

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className">;

interface TextFieldProps extends NativeInputProps {
  label: string;
  error?: string;
  hint?: string;
  // Rendered at the right of the label (e.g. "¿Olvidaste tu contraseña?").
  labelAction?: ReactNode;
}

// Label + input + hint/error, wired with aria attributes for screen readers.
export function TextField({ label, error, hint, labelAction, ...inputProps }: TextFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <FieldLabel htmlFor={id} label={label} action={labelAction} />
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...inputProps}
      />
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

type PasswordFieldProps = Omit<TextFieldProps, "type">;

// Password input with a show/hide toggle.
export function PasswordField({
  label,
  error,
  hint,
  labelAction,
  ...inputProps
}: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.field}>
      <FieldLabel htmlFor={id} label={label} action={labelAction} />
      <div className={styles.inputWrap}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={`${styles.input} ${styles.inputWithAction}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...inputProps}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          aria-controls={id}
        >
          {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
        </button>
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

interface SubmitButtonProps {
  pending: boolean;
  children: ReactNode;
  pendingLabel: string;
}

export function SubmitButton({ pending, children, pendingLabel }: SubmitButtonProps) {
  return (
    <button type="submit" className={styles.submit} disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <span className={styles.spinner} aria-hidden />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

// Form-level error (e.g. wrong credentials). role="alert" announces it.
// `action` is an optional follow-up shown after the message (e.g. a link).
export function FormAlert({ message, action }: { message?: string; action?: ReactNode }) {
  if (!message) return null;
  return (
    <p className={styles.alert} role="alert">
      {message}
      {action ? <> {action}</> : null}
    </p>
  );
}

// Neutral, non-error message (e.g. "Te enviamos un código nuevo").
export function FormNotice({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={styles.notice} role="status">
      {message}
    </p>
  );
}

function FieldLabel({
  htmlFor,
  label,
  action,
}: {
  htmlFor: string;
  label: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.labelRow}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
      </label>
      {action}
    </div>
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) {
    return (
      <p id={`${id}-error`} className={styles.error}>
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-hint`} className={styles.hint}>
        {hint}
      </p>
    );
  }
  return null;
}

function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
