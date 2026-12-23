import Link from "next/link";
import { Clapperboard, LayoutDashboard, ShieldCheck, UserRound } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { daysRemaining, getSubscriptionStatus } from "@/lib/subscription";
import LogoutButton from "./LogoutButton";

const STATUS_LABEL: Record<string, string> = {
  active: "Suscripcion activa",
  pending: "Sin suscripcion",
  expired: "Suscripcion vencida",
  blocked: "Cuenta bloqueada",
};

export default function Navbar({ user }: { user: SessionUser | null }) {
  const status = user ? getSubscriptionStatus(user) : null;
  const days = user ? daysRemaining(user) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand">
            <Clapperboard className="h-5 w-5 text-white" />
          </span>
          <span className="font-display text-2xl tracking-wide text-white">
            CINE<span className="text-brand">PRIVADO</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span className="hidden sm:inline">Panel Admin</span>
                  <span className="sm:hidden">Admin</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Catalogo
                </Link>
              )}

              <div className="hidden md:flex items-center gap-2 rounded-lg border border-zinc-800 bg-panel px-3 py-1.5">
                <UserRound className="h-4 w-4 text-zinc-400" />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-white">{user.name}</p>
                  <p
                    className={`text-[11px] ${
                      status === "active"
                        ? "text-emerald-400"
                        : status === "blocked" || status === "expired"
                          ? "text-red-400"
                          : "text-amber-400"
                    }`}
                  >
                    {STATUS_LABEL[status ?? "pending"]}
                    {status === "active" && days !== null
                      ? ` · ${days} dias`
                      : ""}
                  </p>
                </div>
              </div>

              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                Iniciar sesion
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Registrarse
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
