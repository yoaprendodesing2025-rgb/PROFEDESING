import { redirect } from "next/navigation";
import { Clapperboard } from "lucide-react";
import RegisterForm from "@/components/auth/RegisterForm";
import { getSessionUser } from "@/lib/auth";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand">
            <Clapperboard className="h-6 w-6 text-white" />
          </span>
          <h1 className="mt-4 font-display text-4xl tracking-wide text-white">
            CINE<span className="text-brand">PRIVADO</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Crea tu cuenta para acceder al catalogo
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-panel p-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
