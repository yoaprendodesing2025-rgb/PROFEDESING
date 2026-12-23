import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  addMonths,
  clampMonths,
  getSubscriptionStatus,
  daysRemaining,
} from "@/lib/subscription";

type Params = { params: Promise<{ id: string }> };

function serialize(u: typeof users.$inferSelect) {
  const { passwordHash: _passwordHash, ...safe } = u;
  return {
    ...safe,
    status: getSubscriptionStatus(safe),
    daysRemaining: daysRemaining(safe),
  };
}

export async function PATCH(request: Request, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await params;
  const userId = Number(id);
  if (!Number.isInteger(userId)) {
    return NextResponse.json({ error: "ID invalido" }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 }
    );
  }

  const target = rows[0];
  const body = await request.json();
  const action = String(body.action ?? "");

  let updated = target;

  if (action === "assign") {
    // Asigna una suscripcion nueva de N meses (1-12) contando desde hoy.
    const months = clampMonths(Number(body.months));
    const now = new Date();
    const [row] = await db
      .update(users)
      .set({
        subscriptionMonths: months,
        subscriptionStart: now,
        subscriptionEnd: addMonths(now, months),
        isActive: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    updated = row;
  } else if (action === "extend") {
    // Extiende la suscripcion N meses desde la fecha de vencimiento actual
    // (o desde hoy si ya vencio / no tenia).
    const months = clampMonths(Number(body.months));
    const now = new Date();
    const base =
      target.subscriptionEnd && new Date(target.subscriptionEnd) > now
        ? new Date(target.subscriptionEnd)
        : now;
    const [row] = await db
      .update(users)
      .set({
        subscriptionMonths: target.subscriptionMonths + months,
        subscriptionStart: target.subscriptionStart ?? now,
        subscriptionEnd: addMonths(base, months),
        isActive: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    updated = row;
  } else if (action === "toggleActive") {
    const [row] = await db
      .update(users)
      .set({ isActive: !target.isActive, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    updated = row;
  } else if (action === "setRole") {
    const role = body.role === "admin" ? "admin" : "user";
    if (target.id === admin.id && role !== "admin") {
      return NextResponse.json(
        { error: "No puedes quitarte el rol de administrador." },
        { status: 400 }
      );
    }
    const [row] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    updated = row;
  } else {
    return NextResponse.json(
      { error: "Accion no reconocida." },
      { status: 400 }
    );
  }

  return NextResponse.json({ user: serialize(updated) });
}

export async function DELETE(_request: Request, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await params;
  const userId = Number(id);

  if (userId === admin.id) {
    return NextResponse.json(
      { error: "No puedes eliminar tu propia cuenta." },
      { status: 400 }
    );
  }

  const deleted = await db
    .delete(users)
    .where(eq(users.id, userId))
    .returning({ id: users.id });

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
