import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CinePrivado — Videos privados solo para miembros",
  description:
    "Plataforma de videos privados de YouTube. Solo usuarios registrados con suscripcion activa pueden ver el contenido.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-ink text-zinc-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
