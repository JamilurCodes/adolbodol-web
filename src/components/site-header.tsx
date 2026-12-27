"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Boxes, LayoutDashboard, LogOut, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { UserAvatar } from "@/components/user-avatar";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth.client";
import { cn } from "@/lib/utils";
import { normalizeRole } from "@/types/user";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];
function isActive(path: string, href: string) { return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`); }

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = normalizeRole(user?.role);
  const dashboardHref = role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user";
  const dashboardLabel = role === "admin" ? "Admin Dashboard" : role === "seller" ? "Seller Dashboard" : "Buyer Dashboard";
  const ordersHref = role === "admin" ? "/dashboard/admin/orders" : role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const profileHref = role === "admin" ? "/dashboard/admin/profile" : role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const mobileOpen = openPath === pathname;
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { if (!mobileOpen) return; const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenPath(null); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [mobileOpen]);
  const onSearch = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const q = search.trim(); router.push(q ? `/listings?q=${encodeURIComponent(q)}` : "/listings"); setOpenPath(null); };
  const signOut = async () => {
    setSigningOut(true);
    const result = await authClient.signOut();
    setSigningOut(false);
    if (result.error) {
      toast.add({ type: "error", title: "Could not log out", description: result.error.message });
      return;
    }
    setOpenPath(null);
    toast.add({ type: "success", title: "Logged out", description: "See you again on AdolBodol." });
    router.push("/");
    router.refresh();
  };
  const mobileAccountLink = "flex items-center justify-between border-b border-border py-3.5 text-sm font-semibold text-foreground/75 hover:text-brand";

  return (
    <header className={cn("sticky top-0 z-50 border-b border-black/5 bg-card/95 backdrop-blur-xl transition-shadow", scrolled && "shadow-[0_12px_35px_-24px_rgba(20,44,40,.4)]")}>
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="AdolBodol home" className="shrink-0"><Logo /></Link>
        <nav className="hidden flex-1 items-center justify-center gap-7 xl:flex" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined} className={cn("relative py-2 text-sm font-semibold text-foreground/65 transition-colors hover:text-brand after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform", isActive(pathname, link.href) && "text-brand after:scale-x-100")}>{link.label}</Link>)}
        </nav>
        <form onSubmit={onSearch} className="ml-auto hidden h-11 w-full max-w-[260px] items-center gap-2 rounded-xl border border-border bg-background px-3.5 md:flex">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find something good…" aria-label="Search listings" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          <button type="submit" className="text-xs font-bold text-brand">Search</button>
        </form>
        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0 sm:gap-3">
          <ThemeToggle className="size-10" />
          {user ? <UserMenu name={user.name} email={user.email} image={user.image} role={user.role} /> : !isPending && <>
            <Link href="/sign-in" className="hidden px-2 py-2 text-sm font-semibold text-foreground/75 hover:text-brand sm:inline-flex">Sign in</Link>
            <Link href="/sign-up" className="hidden h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark sm:inline-flex">Join AdolBodol <ArrowRight className="size-4" /></Link>
          </>}
          <button type="button" onClick={() => setOpenPath(mobileOpen ? null : pathname)} aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground xl:hidden">{mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {mobileOpen && <div className="border-t border-border bg-card xl:hidden"><nav className="mx-auto flex max-w-7xl flex-col px-4 py-4 sm:px-6" aria-label="Mobile navigation">
        <form onSubmit={onSearch} className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-3"><Search className="size-4 text-muted-foreground" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button className="text-xs font-bold text-brand">Go</button></form>
        {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpenPath(null)} className={cn("flex items-center justify-between border-b border-border py-3.5 text-sm font-semibold", isActive(pathname, link.href) ? "text-brand" : "text-foreground/75")}>{link.label}<ArrowRight className="size-4 opacity-50" /></Link>)}
        {user ? (
          <div className="mt-4">
            <div className="flex items-center gap-3 rounded-xl bg-secondary p-3">
              <UserAvatar name={user.name} image={user.image} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="mt-2">
              <Link href={dashboardHref} onClick={() => setOpenPath(null)} className={mobileAccountLink}><span className="flex items-center gap-2.5"><LayoutDashboard className="size-4 text-brand" />{dashboardLabel}</span><ArrowRight className="size-4 opacity-50" /></Link>
              <Link href={ordersHref} onClick={() => setOpenPath(null)} className={mobileAccountLink}><span className="flex items-center gap-2.5"><ShoppingBag className="size-4 text-brand" />My Orders</span><ArrowRight className="size-4 opacity-50" /></Link>
              {role === "seller" ? <Link href="/dashboard/seller/listings" onClick={() => setOpenPath(null)} className={mobileAccountLink}><span className="flex items-center gap-2.5"><Boxes className="size-4 text-brand" />My Listings</span><ArrowRight className="size-4 opacity-50" /></Link> : null}
              <Link href={profileHref} onClick={() => setOpenPath(null)} className={mobileAccountLink}><span className="flex items-center gap-2.5"><UserRound className="size-4 text-brand" />Profile Settings</span><ArrowRight className="size-4 opacity-50" /></Link>
              <button type="button" onClick={() => void signOut()} disabled={signingOut} className="flex w-full items-center gap-2.5 py-3.5 text-left text-sm font-semibold text-rose-600 hover:text-rose-700 disabled:opacity-60">
                <LogOut className="size-4" />{signingOut ? "Logging out…" : "Logout"}
              </button>
            </div>
          </div>
        ) : !isPending ? (
          <div className="mt-4 flex gap-2">
            <Link href="/sign-in" onClick={() => setOpenPath(null)} className="flex-1 rounded-xl border border-border py-3 text-center text-sm font-bold">Sign in</Link>
            <Link href="/sign-up" onClick={() => setOpenPath(null)} className="flex-1 rounded-xl bg-brand py-3 text-center text-sm font-bold text-white">Join AdolBodol</Link>
          </div>
        ) : null}
      </nav></div>}
    </header>
  );
}
