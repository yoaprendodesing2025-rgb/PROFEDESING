import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getSubscriptionStatus, daysRemaining } from "@/lib/subscription";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      subscriptionMonths: users.subscriptionMonths,
      subscriptionStart: users.subscriptionStart,
      subscriptionEnd: users.subscriptionEnd,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

  const result = rows.map((u) => ({
    ...u,
    status: getSubscriptionStatus(u),
    daysRemaining: daysRemaining(u),
  }));

  return NextResponse.json({ users: result });
}
