import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Clapperboard,
  Lock,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { getSessionUser } from "@/lib/auth";

const FEATURES = [
  {
    icon: Lock,
    title: "Acceso solo para registrados",
    description:
      "Nadie puede ver el catalogo sin una cuenta. Los videos de YouTube (no listados) solo se muestran dentro de la plataforma.",
  },
  {
    icon: CalendarClock,
    title: "Suscripcion de 1 a 12 meses",
    description:
      "El administrador asigna a cada usuario cuantos meses tendra habilitado el acceso. Al vencer, el catalogo se bloquea automaticamente.",
  },
  {
    icon: ShieldCheck,
    title: "Panel de administracion",
    description:
      "Gestiona usuarios, asigna o extiende suscripciones, bloquea cuentas y publica nuevos videos con solo pegar el enlace de YouTube.",
  },
  {
    icon: PlayCircle,
    title: "Reproductor integrado",
    description:
      "Los miembros con suscripcion activa reproducen los videos sin salir de la pagina, con buscador por titulo y categorias.",
  },
];

export default async function HomePage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen">
      <Navbar user={user} />

      {/* Hero */}
      <section className="border-b border-zinc-800 bg-panel">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/50 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-300">
              <Lock className="h-3.5 w-3.5" />
              Contenido privado
            </span>
            <h1 className="mt-5 font-display text-6xl leading-none tracking-wide text-white sm:text-7xl">
              TUS VIDEOS DE YOUTUBE,
              <br />
              <span className="text-brand">SOLO PARA MIEMBROS</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Publica tus videos en YouTube como no listados y compartelos solo
              con usuarios registrados. El administrador controla el acceso de
              cada miembro con suscripciones de 1 a 12 meses.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link
                  href={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
                >
                  Ir a mi panel
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
                  >
                    Crear cuenta gratis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-zinc-500"
                  >
                    Iniciar sesion
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-zinc-800 bg-panel p-5 transition hover:border-zinc-600 animate-fade-up"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand/15">
                <feature.icon className="h-5 w-5 text-brand" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Como funciona */}
        <div className="mt-14 rounded-xl border border-zinc-800 bg-panel p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-3xl tracking-wide text-white">
            <Clapperboard className="h-7 w-7 text-brand" />
            ¿COMO FUNCIONA?
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <p className="font-display text-4xl text-brand">01</p>
              <h3 className="mt-1 font-semibold text-white">
                Sube tus videos a YouTube
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Sube cada video a YouTube con visibilidad "No listado" y copia
                el enlace.
              </p>
            </div>
            <div>
              <p className="font-display text-4xl text-brand">02</p>
              <h3 className="mt-1 font-semibold text-white">
                Publicalos desde el panel admin
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Pega el enlace en el panel de administracion. El video queda
                disponible solo dentro de esta plataforma.
              </p>
            </div>
            <div>
              <p className="font-display text-4xl text-brand">03</p>
              <h3 className="mt-1 font-semibold text-white">
                Registra usuarios y asigna meses
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Los usuarios se registran solos. Tu les asignas de 1 a 12 meses
                de acceso; al vencer, dejan de ver el contenido.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-8">
        <p className="text-center text-xs text-zinc-600">
          CinePrivado · Plataforma de videos privados para miembros registrados
        </p>
      </footer>
    </div>
  );
}
