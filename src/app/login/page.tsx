import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <>
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-extrabold text-white">Entrar</h1>
        <p className="mt-2 text-white/55">Acede à tua conta APATHANY.</p>
        <LoginForm />
      </div>
    </>
  );
}
