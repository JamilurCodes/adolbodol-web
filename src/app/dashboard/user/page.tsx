import Link from "next/link";
import { Heart, MessageSquareText, PackageCheck, ShoppingBag, Star, Store } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { ResourcePanel } from "@/components/dashboard/resource-panel";
import { serverApiFetch } from "@/lib/server-api";
import { formatDate, formatTaka } from "@/lib/format";

type ReviewRow = {
  id?: string;
  _id?: string;
  rating?: number;
  comment?: string;
  createdAt?: string;
};
type Overview = {
  stats: { totalOrders: number; totalSpent: number; wishlistCount: number };
  recentOrders: Record<string, unknown>[];
  recentReviews: ReviewRow[];
};
export const metadata = { title: "Buyer dashboard" };

export default async function UserOverviewPage() {
  let overview: Overview | null = null;
  let error = "";
  try {
    overview = await serverApiFetch<Overview>("/api/dashboard/user");
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not load your dashboard.";
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[.18em] text-brand">Your marketplace</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Buyer dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground">Track purchases, saved finds, and your community reviews.</p>
      </header>
      {error ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">{error}</div>
      ) : overview ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Orders placed" value={overview.stats.totalOrders} hint="Your purchases" icon={<ShoppingBag className="size-5" />} />
            <StatCard
              label="Total spent"
              value={formatTaka(overview.stats.totalSpent)}
              hint="Successfully paid orders"
              icon={<PackageCheck className="size-5" />}
              accent="green"
            />
            <StatCard label="Saved items" value={overview.stats.wishlistCount} hint="Items in your wishlist" icon={<Heart className="size-5" />} accent="amber" />
          </div>
          <ResourcePanel
            title="Recent orders"
            description="Your latest purchases and payment states."
            endpoint="/api/orders/mine"
            resourceKey="orders"
            mode="buyer-orders"
            emptyLabel="You have not placed an order yet."
          />
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <MessageSquareText className="size-4 text-brand" />Your recent reviews
              </h2>
              <Link href="/dashboard/user/reviews" className="text-xs font-bold text-brand hover:underline">
                View all reviews
              </Link>
            </div>
            {overview.recentReviews?.length ? (
              <ul className="mt-4 divide-y divide-border">
                {overview.recentReviews.map((review, index) => {
                  const rating = Number(review.rating) || 0;
                  return (
                    <li key={review.id ?? review._id ?? index} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600" aria-label={`${rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, star) => (
                            <Star key={star} className={`size-3.5 ${star < rating ? "fill-current" : "opacity-25"}`} />
                          ))}
                          <span className="ml-1 text-muted-foreground">{rating}/5</span>
                        </span>
                        {review.createdAt ? <span className="text-[11px] text-muted-foreground">{formatDate(review.createdAt)}</span> : null}
                      </div>
                      {review.comment ? <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{review.comment}</p> : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                You have not written any reviews yet. After a paid order is delivered, you can share your experience from the order page.
              </p>
            )}
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/dashboard/user/wishlist" className="rounded-2xl border border-border bg-card p-5 transition hover:border-brand/40">
              <Heart className="size-5 text-brand" />
              <h2 className="mt-3 font-extrabold">Saved items</h2>
              <p className="mt-1 text-xs text-muted-foreground">Return to products you have bookmarked.</p>
            </Link>
            <Link href="/dashboard/user/become-seller" className="rounded-2xl border border-border bg-card p-5 transition hover:border-brand/40">
              <Store className="size-5 text-brand" />
              <h2 className="mt-3 font-extrabold">Become a seller</h2>
              <p className="mt-1 text-xs text-muted-foreground">Apply to list products in the community.</p>
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
