import Link from "next/link";
import { headers } from "next/headers";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";
import { auth } from "@/lib/auth";
import { dashboardHome } from "@/lib/dashboard";
import { normalizeRole } from "@/types/user";

export const metadata = { title: "Unauthorized" };

export default async function UnauthorizedPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  const role = session ? normalizeRole((session.user as { role?: string }).role) : null;
  const dashboardHref = role ? dashboardHome[role] : "/dashboard";

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20">
      <div className="w-full rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-sm">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          <ShieldAlert className="size-8" />
        </span>
        <p className="mt-6 text-xs font-black uppercase tracking-[.2em] text-brand">403 · Unauthorized</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">You do not have access to that page.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Your account is signed in, but this area belongs to a different role. You can return home or continue in the dashboard that matches your account.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-extrabold text-white">
            <ArrowLeft className="size-4" />Back home
          </Link>
          <Link href={dashboardHref} className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-5 text-sm font-bold">
            <LayoutDashboard className="size-4" />Go to my dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
