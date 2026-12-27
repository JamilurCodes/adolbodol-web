import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BadgeCheck, Boxes, ClipboardList, PackageCheck, Truck } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardBarChart } from "@/components/dashboard/bar-chart";
import { ResourcePanel } from "@/components/dashboard/resource-panel";
import { auth } from "@/lib/auth";
import { serverApiFetch } from "@/lib/server-api";
import { formatTaka } from "@/lib/format";

type SellerOverview = {
  stats: {
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    totalSales: number;
    revenue: number;
    pendingShipments: number;
  };
  monthlySales: { _id: string; revenue: number; orders: number }[];
};
export const metadata = { title: "Seller dashboard" };

export default async function SellerOverviewPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in?callbackURL=%2Fdashboard%2Fseller");
  const status = (session.user as { sellerStatus?: string }).sellerStatus;
  if (status !== "approved") {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-7 dark:border-amber-900 dark:bg-amber-950/30">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <BadgeCheck className="size-6" />
        </span>
        <p className="mt-4 text-xs font-black uppercase tracking-widest text-amber-800 dark:text-amber-300">Seller verification</p>
        <h1 className="mt-2 text-2xl font-black text-amber-950 dark:text-amber-100">
          {status === "rejected" ? "Seller access not approved" : "Your seller account is under review"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-amber-900/80 dark:text-amber-100/75">
          {status === "rejected"
            ? "Your account remains available for buying. Review your application status or submit a new application from the buyer dashboard."
            : "You can browse and buy while an administrator reviews your seller profile. Listing creation and seller operations unlock after approval."}
        </p>
        <Link href="/dashboard/user/become-seller" className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white">
          View application status
        </Link>
      </div>
    );
  }
  let data: SellerOverview | null = null;
  let error = "";
  try {
    data = await serverApiFetch<SellerOverview>("/api/dashboard/seller");
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not load seller analytics.";
  }
  if (!data) return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">{error}</div>;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-widest text-brand">Seller workspace</p>
        <h1 className="mt-2 text-3xl font-black">Your shop at a glance</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage your listings and keep every buyer up to date.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total listings" value={data.stats.totalListings} icon={<Boxes className="size-5" />} />
        <StatCard
          label="Active listings"
          value={data.stats.activeListings}
          hint="Approved and visible"
          icon={<PackageCheck className="size-5" />}
          accent="green"
        />
        <StatCard label="Orders received" value={data.stats.totalSales} icon={<ClipboardList className="size-5" />} accent="amber" />
        <StatCard label="Sales revenue" value={formatTaka(data.stats.revenue)} hint="Paid orders" icon={<Truck className="size-5" />} />
        <StatCard
          label="Pending shipments"
          value={data.stats.pendingShipments}
          hint={data.stats.pendingShipments > 0 ? "Paid orders waiting to ship — open sales" : "No paid orders waiting to ship"}
          icon={<Truck className="size-5" />}
          accent={data.stats.pendingShipments > 0 ? "amber" : "green"}
          href="/dashboard/seller/sales"
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <DashboardBarChart
          title="Listing status"
          description="Your inventory by moderation and sales status."
          data={[
            { label: "Active", value: data.stats.activeListings },
            { label: "Pending review", value: data.stats.pendingListings },
            { label: "Sold", value: data.stats.soldListings },
          ]}
        />
        <DashboardBarChart
          title="Monthly sales revenue (৳)"
          data={data.monthlySales.map((x) => ({ label: x._id, value: x.revenue, hint: `${x.orders} orders` }))}
        />
      </div>
      <ResourcePanel
        title="Recent sales"
        endpoint="/api/orders/seller"
        resourceKey="orders"
        mode="seller-orders"
        emptyLabel="No orders have arrived yet."
      />
    </div>
  );
}
