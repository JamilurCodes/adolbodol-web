"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BadgeCheck, Boxes, ChartNoAxesCombined, ClipboardList, CreditCard, Heart, LayoutDashboard, ListChecks, MessageSquareText, PackagePlus, ShoppingBag, Store, UserRound, Users } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { NotificationCenter } from "@/components/dashboard/notification-center";
import { cn } from "@/lib/utils";
import type { DashboardRole } from "@/types/user";
type User = { name: string; email: string; image?: string | null; businessName?: string | null; sellerStatus?: string | null };
type Nav = { href: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const nav: Record<DashboardRole, Nav[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/user/wishlist", label: "Saved items", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My reviews", icon: MessageSquareText },
    { href: "/dashboard/user/become-seller", label: "Become a seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile settings", icon: UserRound },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/seller/listings", label: "My listings", icon: Boxes },
    { href: "/dashboard/seller/listings/create", label: "Create listing", icon: PackagePlus, exact: true },
    { href: "/dashboard/seller/sales", label: "Sales & orders", icon: ClipboardList },
    { href: "/dashboard/seller/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/seller/purchases", label: "My purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Business profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: ChartNoAxesCombined, exact: true },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Sellers", icon: BadgeCheck },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Boxes },
    { href: "/dashboard/admin/categories", label: "Categories", icon: ListChecks },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareText },
    { href: "/dashboard/admin/profile", label: "Profile settings", icon: UserRound },
  ],
};
const roleName: Record<DashboardRole, string> = { user: "Buyer", seller: "Seller", admin: "Admin" };
function active(path: string, item: Nav, items: Nav[]) {
  if (item.exact) return path === item.href;
  if (items.some((x) => x.exact && path === x.href)) return false;
  return path === item.href || path.startsWith(`${item.href}/`);
}
export function DashboardShell({ role, user, children }: { role: DashboardRole; user: User; children: ReactNode }) {
  const path = usePathname(); const displayName = user.businessName?.trim() || user.name;
  const visibleNav = role === "seller" && user.sellerStatus !== "approved" ? nav.seller.filter((item) => ["/dashboard/seller", "/dashboard/seller/purchases", "/dashboard/seller/profile"].includes(item.href)) : nav[role];
  return <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-7 sm:px-6 lg:flex-row lg:gap-8 lg:px-8 lg:py-10"><aside className="lg:w-64 lg:shrink-0"><div className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-28"><div className="flex items-center gap-3"><UserAvatar name={displayName} image={user.image} className="size-11" /><div className="min-w-0"><p className="truncate text-sm font-extrabold">{displayName}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div></div><span className="mt-3 inline-flex rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-brand">{roleName[role]} workspace</span><nav aria-label={`${roleName[role]} dashboard`} className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">{visibleNav.map((item) => { const Icon = item.icon; const selected = active(path, item, visibleNav); return <Link key={item.href} href={item.href} aria-current={selected ? "page" : undefined} className={cn("inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition", selected ? "bg-brand text-white shadow-sm" : "text-foreground/70 hover:bg-secondary hover:text-foreground")}><Icon className="size-4" />{item.label}</Link>; })}</nav><Link href="/listings" className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-xs font-bold text-muted-foreground hover:text-brand"><ArrowLeft className="size-3.5" />Back to marketplace</Link></div></aside><main className="min-w-0 flex-1"><div className="mb-4 flex justify-end"><NotificationCenter /></div>{children}</main></div>;
}
