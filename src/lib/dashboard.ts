import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, type DashboardRole } from "@/types/user";
export const dashboardHome: Record<DashboardRole, string> = { user: "/dashboard/user", seller: "/dashboard/seller", admin: "/dashboard/admin" };
export async function getDashboardSession(callbackURL = "/dashboard") {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`);
  return session;
}
export async function requireDashboardRole(role: DashboardRole) {
  const session = await getDashboardSession(`/dashboard/${role}`);
  const blocked = Boolean((session.user as { isBanned?: boolean }).isBanned);
  if (blocked) return { session, blocked: true as const };
  const actual = normalizeRole((session.user as { role?: string }).role);
  const allowed = role === "user" ? actual === "user" || actual === "seller" : actual === role;
  if (!allowed) redirect("/unauthorized");
  return { session, blocked: false as const };
}
