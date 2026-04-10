import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <>
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-extrabold text-white">Criar conta</h1>
        <p className="mt-2 text-white/55">
          Regista-te na APATHANY para acederes a todas as funcionalidades.
        </p>
        <SignupForm />
      </div>
    </>
  );
}
