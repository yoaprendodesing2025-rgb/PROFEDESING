import { redirect } from "next/navigation";
import { count, sql } from "drizzle-orm";
import {
  CalendarCheck2,
  Clapperboard,
  Eye,
  Hourglass,
  ShieldCheck,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import AdminTabs from "@/components/admin/AdminTabs";
import { getSessionUser, requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { users, videos } from "@/db/schema";

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin) {
    const session = await getSessionUser();
    if (!session) redirect("/login");
    redirect("/dashboard");
  }

  const [userCount] = await db.select({ value: count() }).from(users);
  const [videoCount] = await db.select({ value: count() }).from(videos);

  const [viewsResult] = await db
    .select({ value: sql<number>`coalesce(sum(${videos.views}), 0)` })
    .from(videos);

  const now = new Date();
  const [activeSubs] = await db
    .select({ value: count() })
    .from(users)
    .where(
      sql`${users.isActive} = true and ${users.subscriptionEnd} is not null and ${users.subscriptionEnd} > ${now.toISOString()}`
    );

  const [pendingSubs] = await db
    .select({ value: count() })
    .from(users)
    .where(
      sql`${users.role} = 'user' and (${users.subscriptionEnd} is null or ${users.subscriptionEnd} <= ${now.toISOString()})`
    );

  const stats = [
    {
      icon: Users,
      label: "Usuarios registrados",
      value: userCount.value,
      hint: "Cuentas creadas en la plataforma",
    },
    {
      icon: CalendarCheck2,
      label: "Suscripciones activas",
      value: activeSubs.value,
      hint: "Pueden ver el catalogo ahora",
    },
    {
      icon: Hourglass,
      label: "Pendientes / vencidas",
      value: pendingSubs.value,
      hint: "Sin acceso hasta renovar",
    },
    {
      icon: Clapperboard,
      label: "Videos publicados",
      value: videoCount.value,
      hint: "Contenido en el catalogo",
    },
    {
      icon: Eye,
      label: "Vistas totales",
      value: Number(viewsResult.value).toLocaleString("es-ES"),
      hint: "Reproducciones registradas",
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar user={admin} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 animate-fade-up">
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-white">
            <ShieldCheck className="h-7 w-7 text-brand" />
            Panel de administracion
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Gestiona usuarios, asigna suscripciones de 1 a 12 meses y publica
            videos privados de YouTube.
          </p>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-800 bg-panel p-4 animate-fade-up"
            >
              <stat.icon className="h-5 w-5 text-brand" />
              <p className="mt-3 font-display text-4xl tracking-wide text-white">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-200">
                {stat.label}
              </p>
              <p className="text-xs text-zinc-500">{stat.hint}</p>
            </div>
          ))}
        </div>

        <AdminTabs />
      </main>
    </div>
  );
}
