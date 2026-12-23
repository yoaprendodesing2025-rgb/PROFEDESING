import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  CalendarClock,
  CircleAlert,
  Hourglass,
  Lock,
  ShieldAlert,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Catalog from "@/components/Catalog";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { videos } from "@/db/schema";
import {
  daysRemaining,
  formatDate,
  getSubscriptionStatus,
} from "@/lib/subscription";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "admin") redirect("/admin");

  const status = getSubscriptionStatus(user);
  const days = daysRemaining(user);

  const blockedMessages = {
    blocked: {
      icon: ShieldAlert,
      title: "Cuenta bloqueada",
      text: "Tu cuenta fue bloqueada por el administrador. Contacta con el soporte para mas informacion.",
    },
    pending: {
      icon: Hourglass,
      title: "Suscripcion pendiente de asignacion",
      text: "Tu cuenta esta registrada, pero aun no tienes acceso a los videos. Un administrador debe asignarte una suscripcion de 1 a 12 meses para habilitar tu acceso.",
    },
    expired: {
      icon: CircleAlert,
      title: "Suscripcion vencida",
      text: `Tu suscripcion vencio el ${formatDate(user.subscriptionEnd)}. Contacta con el administrador para renovarla y volver a ver el catalogo.`,
    },
  } as const;

  return (
    <div className="min-h-screen">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {status !== "active" ? (
          <div className="mx-auto max-w-lg animate-fade-up">
            <div className="rounded-xl border border-zinc-800 bg-panel p-8 text-center">
              {(() => {
                const BlockedIcon = blockedMessages[status].icon;
                return (
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-950">
                    <BlockedIcon className="h-7 w-7 text-red-400" />
                  </span>
                );
              })()}
              <h1 className="mt-4 text-xl font-bold text-white">
                {blockedMessages[status].title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {blockedMessages[status].text}
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400">
                <Lock className="h-3.5 w-3.5" />
                El catalogo solo es visible para miembros con suscripcion activa.
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-col gap-4 rounded-xl border border-emerald-900/60 bg-emerald-950/30 p-5 sm:flex-row sm:items-center sm:justify-between animate-fade-up">
              <div>
                <h1 className="text-xl font-bold text-white">
                  Hola, {user.name}
                </h1>
                <p className="mt-0.5 text-sm text-zinc-400">
                  Bienvenido a tu catalogo privado.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-emerald-800 bg-zinc-900 px-3 py-2 text-sm">
                <CalendarClock className="h-4 w-4 text-emerald-400" />
                <span className="text-zinc-300">
                  Suscripcion activa hasta el{" "}
                  <strong className="text-white">
                    {formatDate(user.subscriptionEnd)}
                  </strong>
                  {days !== null && (
                    <span className="text-zinc-400"> · quedan {days} dias</span>
                  )}
                </span>
              </div>
            </div>

            <Catalog
              videos={await db
                .select()
                .from(videos)
                .where(eq(videos.isActive, true))
                .orderBy(desc(videos.createdAt))}
            />
          </>
        )}
      </main>
    </div>
  );
}
