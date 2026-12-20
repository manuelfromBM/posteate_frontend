"use client";

import { useState, type FormEvent } from "react";

import type { AuthResult } from "./authClient";
import { hasErrors, type FieldErrors } from "./validation";

type Status = "idle" | "pending" | "success";

interface UseAuthFormOptions<V extends Record<string, string>> {
  initialValues: V;
  validate: (values: V) => FieldErrors<keyof V & string>;
  submit: (values: V) => Promise<AuthResult>;
  // Runs after a successful submit (e.g. redirect). Without it the form
  // switches to its success state.
  onSuccess?: (values: V) => void;
}

// Shared state for the auth forms: values, validation and submit status.
// Errors appear after the first submit and then update while the user types.
export function useAuthForm<V extends Record<string, string>>({
  initialValues,
  validate,
  submit,
  onSuccess,
}: UseAuthFormOptions<V>) {
  const [values, setValues] = useState<V>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<{ code: string; message: string }>();

  const errors: FieldErrors<keyof V & string> = submitted ? validate(values) : {};

  const setValue = (name: keyof V, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  // Props for a controlled input bound to `name`.
  const field = (name: keyof V & string) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) => setValue(name, event.target.value),
    error: errors[name],
  });

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // currentTarget is cleared once the handler returns, so keep the form.
    const form = event.currentTarget;
    if (status === "pending") return;
    setSubmitted(true);
    setFormError(undefined);

    if (hasErrors(validate(values))) {
      // Move focus to the first invalid field so keyboard and screen reader
      // users land on the problem.
      requestAnimationFrame(() => {
        form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setStatus("pending");
    try {
      const result = await submit(values);
      if (result.ok) {
        if (onSuccess) {
          // Stay "pending" while navigating away so the button is not re-enabled.
          onSuccess(values);
        } else {
          setStatus("success");
        }
      } else {
        setFormError({ code: result.code, message: result.message });
        setStatus("idle");
      }
    } catch {
      setFormError({
        code: "UNKNOWN",
        message: "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.",
      });
      setStatus("idle");
    }
  };

  return {
    values,
    setValue,
    field,
    onSubmit,
    formError: formError?.message,
    formErrorCode: formError?.code,
    pending: status === "pending",
    succeeded: status === "success",
  };
}
