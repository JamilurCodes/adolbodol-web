import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireDashboardRole } from "@/lib/dashboard";
export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const { session, blocked } = await requireDashboardRole("admin");
  if (blocked) return <div className="mx-auto max-w-3xl px-5 py-16 text-center"><h1 className="text-2xl font-black">Account access restricted</h1><p className="mt-3 text-sm text-muted-foreground">Please contact support for help.</p></div>;
  return <DashboardShell role="admin" user={{ name: session.user.name, email: session.user.email, image: session.user.image }}>{children}</DashboardShell>;
}
