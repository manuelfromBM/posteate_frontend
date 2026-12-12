import Link from "next/link";

import { AuthCard } from "./components/AuthCard";
import formStyles from "./components/Form.module.css";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { FORGOT_PASSWORD_PATH, LOGIN_PATH, REGISTER_PATH } from "./lib/paths";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { ResetPasswordForm } from "./ResetPasswordForm";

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
      subtitle="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva."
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

export function ResetPasswordPage({ token }: { token: string | null }) {
  if (!token) {
    return (
      <AuthCard
        title="Enlace no válido"
        subtitle="Este enlace para cambiar la contraseña no es válido o ya se usó."
        footer={<Link href={LOGIN_PATH}>Volver a ingresar</Link>}
      >
        <div className={formStyles.actions}>
          <Link href={FORGOT_PASSWORD_PATH} className={formStyles.primaryLink}>
            Pedir un enlace nuevo
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Nueva contraseña" subtitle="Elige una contraseña que no uses en otros sitios.">
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
