import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getSubscriptionStatus, daysRemaining } from "@/lib/subscription";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      subscriptionMonths: user.subscriptionMonths,
      subscriptionStart: user.subscriptionStart,
      subscriptionEnd: user.subscriptionEnd,
      status: getSubscriptionStatus(user),
      daysRemaining: daysRemaining(user),
    },
  });
}
