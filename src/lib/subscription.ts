export const MIN_MONTHS = 1;
export const MAX_MONTHS = 12;

/** Subconjunto minimo de datos necesarios para evaluar una suscripcion. */
export interface SubscriptionLike {
  isActive: boolean;
  subscriptionEnd: Date | string | null;
}

/** Suma meses calendario a una fecha. */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/** Normaliza el numero de meses entre 1 y 12. */
export function clampMonths(months: number): number {
  if (Number.isNaN(months)) return MIN_MONTHS;
  return Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, Math.floor(months)));
}

/** Un usuario puede ver videos si esta activo y su suscripcion no vencio. */
export function isSubscriptionActive(user: SubscriptionLike): boolean {
  if (!user.isActive) return false;
  if (!user.subscriptionEnd) return false;
  return new Date(user.subscriptionEnd).getTime() > Date.now();
}

/** Dias restantes de suscripcion (null si no tiene). */
export function daysRemaining(user: SubscriptionLike): number | null {
  if (!user.subscriptionEnd) return null;
  const diff = new Date(user.subscriptionEnd).getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/** Estado legible de la suscripcion para la interfaz. */
export type SubscriptionStatus =
  | "blocked" // cuenta bloqueada por el admin
  | "pending" // registrada, aun sin suscripcion asignada
  | "expired" // suscripcion vencida
  | "active"; // suscripcion activa

export function getSubscriptionStatus(user: SubscriptionLike): SubscriptionStatus {
  if (!user.isActive) return "blocked";
  if (!user.subscriptionEnd) return "pending";
  if (new Date(user.subscriptionEnd).getTime() <= Date.now()) return "expired";
  return "active";
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
