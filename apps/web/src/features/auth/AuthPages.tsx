import Link from "next/link";

import { AuthCard } from "./components/AuthCard";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LOGIN_PATH, REGISTER_PATH } from "./lib/paths";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { VerifyEmailForm } from "./VerifyEmailForm";

// Server Components: static copy here, the interactive form is a Client Component.

export function LoginPage() {
  return (
    <AuthCard
      title="Ingresar"
      subtitle="Necesitas una cuenta solo para publicar. Para buscar y contactar no hace falta."
      footer={
        <>
          ¿No tienes cuenta? <Link href={REGISTER_PATH}>Regístrate</Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}

export function RegisterPage() {
  return (
    <AuthCard
      title="Crear cuenta"
      subtitle="Publica arriendos, empleos, servicios y más en tu comuna."
      footer={
        <>
          ¿Ya tienes cuenta? <Link href={LOGIN_PATH}>Ingresa</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}

export function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Recuperar contraseña"
      subtitle="Escribe el correo de tu cuenta y te enviaremos un código para crear una nueva."
      footer={
        <>
          ¿Te acordaste? <Link href={LOGIN_PATH}>Vuelve a ingresar</Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}

export function VerifyEmailPage({ email }: { email: string }) {
  return (
    <AuthCard
      title="Confirma tu correo"
      subtitle="Te enviamos un código de 6 números. Revisa también la carpeta de spam."
      footer={
        <>
          ¿Ya confirmaste? <Link href={LOGIN_PATH}>Ingresa</Link>
        </>
      }
    >
      <VerifyEmailForm initialEmail={email} />
    </AuthCard>
  );
}

export function ResetPasswordPage({ email }: { email: string }) {
  return (
    <AuthCard
      title="Nueva contraseña"
      subtitle="Si el correo tiene una cuenta, te enviamos un código. Elige una contraseña que no uses en otros sitios."
      footer={<Link href={LOGIN_PATH}>Volver a ingresar</Link>}
    >
      <ResetPasswordForm initialEmail={email} />
    </AuthCard>
  );
}
