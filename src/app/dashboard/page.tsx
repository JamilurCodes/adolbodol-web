import { redirect } from "next/navigation";
import { dashboardHome, getDashboardSession } from "@/lib/dashboard";
import { normalizeRole } from "@/types/user";
export default async function DashboardRoot() { const session = await getDashboardSession(); redirect(dashboardHome[normalizeRole((session.user as { role?: string }).role)]); }
