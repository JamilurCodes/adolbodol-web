"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boxes, ChevronDown, LayoutDashboard, LogOut, ShoppingBag, UserRound } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth.client";
import { normalizeRole } from "@/types/user";

type Props = { name: string; email: string; image?: string | null; role?: string | null };

const itemClass = "flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-sm font-semibold hover:bg-secondary";

export function UserMenu({ name, email, image, role }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const normalized = normalizeRole(role);
  const dashboard = normalized === "admin" ? "/dashboard/admin" : normalized === "seller" ? "/dashboard/seller" : "/dashboard/user";
  const orders = normalized === "admin" ? "/dashboard/admin/orders" : normalized === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const profile = normalized === "admin" ? "/dashboard/admin/profile" : normalized === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";
  const roleLabel = normalized === "admin" ? "Administrator" : normalized === "seller" ? "Seller account" : "Buyer account";
  const roleDashboardLabel = normalized === "admin" ? "Admin Dashboard" : normalized === "seller" ? "Seller Dashboard" : "Buyer Dashboard";

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", key); };
  }, [open]);

  const signOut = async () => {
    setBusy(true);
    const result = await authClient.signOut();
    setBusy(false);
    if (result.error) {
      toast.add({ type: "error", title: "Could not log out", description: result.error.message });
      return;
    }
    toast.add({ type: "success", title: "Logged out", description: "See you again on AdolBodol." });
    router.push("/");
    router.refresh();
  };

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-xl border border-border bg-card py-1.5 pr-2.5 pl-1.5 text-sm font-semibold">
        <UserAvatar name={name} image={image} />
        <span className="max-w-28 truncate">{name.split(" ")[0]}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-[calc(100%+0.65rem)] w-64 rounded-2xl border border-border bg-card p-2 shadow-xl">
          <div className="flex items-center gap-3 px-2 py-3">
            <UserAvatar name={name} image={image} className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-brand">{roleLabel}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-border" />
          <Link href={dashboard} role="menuitem" onClick={() => setOpen(false)} className={itemClass}><LayoutDashboard className="size-4" />{roleDashboardLabel}</Link>
          {normalized === "seller" ? <Link href="/dashboard/seller/listings" role="menuitem" onClick={() => setOpen(false)} className={itemClass}><Boxes className="size-4" />My Listings</Link> : null}
          <Link href={orders} role="menuitem" onClick={() => setOpen(false)} className={itemClass}><ShoppingBag className="size-4" />My Orders</Link>
          <Link href={profile} role="menuitem" onClick={() => setOpen(false)} className={itemClass}><UserRound className="size-4" />Profile Settings</Link>
          <button type="button" role="menuitem" onClick={() => void signOut()} disabled={busy} className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:hover:bg-rose-950/30">
            <LogOut className="size-4" />{busy ? "Logging out…" : "Logout"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
