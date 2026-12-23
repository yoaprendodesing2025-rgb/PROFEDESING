"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { formatDate } from "@/lib/subscription";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  subscriptionMonths: number;
  subscriptionStart: string | null;
  subscriptionEnd: string | null;
  createdAt: string;
  status: "blocked" | "pending" | "expired" | "active";
  daysRemaining: number | null;
}

const STATUS_STYLE: Record<AdminUser["status"], string> = {
  active: "bg-emerald-950 text-emerald-300 border-emerald-800",
  pending: "bg-amber-950 text-amber-300 border-amber-800",
  expired: "bg-red-950 text-red-300 border-red-800",
  blocked: "bg-zinc-800 text-zinc-300 border-zinc-600",
};

const STATUS_LABEL: Record<AdminUser["status"], string> = {
  active: "Activa",
  pending: "Sin suscripcion",
  expired: "Vencida",
  blocked: "Bloqueada",
};

const MONTH_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function UsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [assignMonths, setAssignMonths] = useState<Record<number, number>>({});
  const [extendMonths, setExtendMonths] = useState<Record<number, number>>({});

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al cargar usuarios");
      setUsers(data.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function patchUser(
    id: number,
    payload: Record<string, unknown>,
    confirmMessage?: string
  ) {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al actualizar");
      setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(user: AdminUser) {
    if (
      !window.confirm(
        `¿Eliminar la cuenta de ${user.name} (${user.email})? Esta accion no se puede deshacer.`
      )
    )
      return;
    setBusyId(user.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al eliminar");
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-zinc-400">
        <Loader2 className="h-5 w-5 animate-spin" /> Cargando usuarios...
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-lg border border-red-900 bg-red-950/50 px-3 py-2.5 text-sm text-red-300">
          {error}
        </div>
      )}

      {users.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-800 py-16 text-center">
          <Users className="h-10 w-10 text-zinc-600" />
          <p className="text-sm text-zinc-400">
            Aun no hay usuarios registrados.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-panel text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-4 py-3 font-semibold">Usuario</th>
                <th className="px-4 py-3 font-semibold">Rol</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold">Suscripcion</th>
                <th className="px-4 py-3 font-semibold">Asignar meses</th>
                <th className="px-4 py-3 font-semibold">Extender</th>
                <th className="px-4 py-3 font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const busy = busyId === user.id;
                return (
                  <tr
                    key={user.id}
                    className="border-b border-zinc-800/70 align-top transition hover:bg-panel/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-white">{user.name}</p>
                          <p className="text-xs text-zinc-500">{user.email}</p>
                          <p className="text-[11px] text-zinc-600">
                            Registrado el {formatDate(user.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          user.role === "admin"
                            ? "border-brand/60 bg-brand/10 text-red-300"
                            : "border-zinc-700 bg-zinc-800 text-zinc-300"
                        }`}
                      >
                        {user.role === "admin" ? "Admin" : "Usuario"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[user.status]}`}
                      >
                        {user.status === "active" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <CalendarClock className="h-3 w-3" />
                        )}
                        {STATUS_LABEL[user.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-400">
                      {user.subscriptionEnd ? (
                        <>
                          <p>
                            Vence:{" "}
                            <span className="font-semibold text-zinc-200">
                              {formatDate(user.subscriptionEnd)}
                            </span>
                          </p>
                          <p>
                            {user.daysRemaining !== null && user.daysRemaining > 0
                              ? `${user.daysRemaining} dias restantes`
                              : "Vencida"}
                            {" · "}
                            {user.subscriptionMonths} meses acumulados
                          </p>
                        </>
                      ) : (
                        <span className="text-zinc-500">Sin suscripcion</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={assignMonths[user.id] ?? 1}
                          onChange={(e) =>
                            setAssignMonths({
                              ...assignMonths,
                              [user.id]: Number(e.target.value),
                            })
                          }
                          className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-white outline-none focus:border-brand"
                        >
                          {MONTH_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m} {m === 1 ? "mes" : "meses"}
                            </option>
                          ))}
                        </select>
                        <button
                          disabled={busy}
                          onClick={() =>
                            patchUser(user.id, {
                              action: "assign",
                              months: assignMonths[user.id] ?? 1,
                            })
                          }
                          className="rounded-md bg-brand px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50"
                        >
                          Asignar
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={extendMonths[user.id] ?? 1}
                          onChange={(e) =>
                            setExtendMonths({
                              ...extendMonths,
                              [user.id]: Number(e.target.value),
                            })
                          }
                          className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-white outline-none focus:border-brand"
                        >
                          {MONTH_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              +{m} {m === 1 ? "mes" : "meses"}
                            </option>
                          ))}
                        </select>
                        <button
                          disabled={busy}
                          onClick={() =>
                            patchUser(user.id, {
                              action: "extend",
                              months: extendMonths[user.id] ?? 1,
                            })
                          }
                          className="rounded-md border border-zinc-600 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-400 disabled:opacity-50"
                        >
                          Extender
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={busy}
                          title={user.isActive ? "Bloquear usuario" : "Desbloquear usuario"}
                          onClick={() =>
                            patchUser(
                              user.id,
                              { action: "toggleActive" },
                              user.isActive
                                ? `¿Bloquear a ${user.name}? No podra iniciar sesion.`
                                : `¿Desbloquear a ${user.name}?`
                            )
                          }
                          className={`rounded-md border p-1.5 transition disabled:opacity-50 ${
                            user.isActive
                              ? "border-zinc-700 text-zinc-300 hover:border-amber-600 hover:text-amber-400"
                              : "border-zinc-700 text-zinc-300 hover:border-emerald-600 hover:text-emerald-400"
                          }`}
                        >
                          {user.isActive ? (
                            <Ban className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          disabled={busy}
                          title="Eliminar usuario"
                          onClick={() => deleteUser(user)}
                          className="rounded-md border border-zinc-700 p-1.5 text-zinc-300 transition hover:border-red-600 hover:text-red-400 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-xs text-zinc-500">
        <strong className="text-zinc-400">Asignar</strong> crea una suscripcion
        nueva contando desde hoy. <strong className="text-zinc-400">Extender</strong>{" "}
        suma meses a la fecha de vencimiento actual. Limite por asignacion: 1 a
        12 meses.
      </p>
    </div>
  );
}
