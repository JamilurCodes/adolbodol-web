import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Eye, MapPin, ShieldCheck, Star } from "lucide-react";
import { BuyNowButton } from "@/components/listings/buy-now-button";
import { WishlistButton } from "@/components/listings/wishlist-button";
import { publicApiFetch } from "@/lib/api";
import { serverApiFetch } from "@/lib/server-api";
import { formatDate, formatTaka } from "@/lib/format";
import { listingImageSrc } from "@/lib/url";
import type { ListingDetailsResponse } from "@/types/listing";

type SellerReviewsResponse = {
  averageRating: number | null;
  total: number;
  reviews: Array<{ id: string; rating: number; comment: string; createdAt: string; reviewerName: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = await publicApiFetch<ListingDetailsResponse>(`/api/listings/${id}`).catch(() => null);
  return { title: data?.listing.title ?? "Listing not found", description: data?.listing.description.slice(0, 160) };
}

export default async function ListingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await publicApiFetch<ListingDetailsResponse>(`/api/listings/${id}`).catch(() => null);
  if (!data?.listing) notFound();
  const listing = data.listing;
  const reputation = listing.sellerId
    ? await publicApiFetch<SellerReviewsResponse>(`/api/reviews/seller/${listing.sellerId}`).catch(() => null)
    : null;
  const wishlist = await serverApiFetch<{ items: Array<{ id: string }> }>("/api/wishlist").catch(() => null);
  const initiallySaved = Boolean(wishlist?.items.some((item) => item.id === listing.id));

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      <Link href="/listings" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-brand"><ArrowLeft className="size-4" />Back to listings</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.12fr_.88fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] bg-secondary">
            <Image src={listingImageSrc(listing.images?.[0])} alt={listing.title} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
          </div>
          {listing.images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{listing.images.slice(1, 5).map((image, index) => <div key={image} className="relative aspect-square overflow-hidden rounded-xl bg-secondary"><Image src={listingImageSrc(image)} alt={`${listing.title} image ${index + 2}`} fill unoptimized sizes="160px" className="object-cover" /></div>)}</div>}
          <div className="mt-7 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">About this item</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{listing.description}</p>
            <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Condition</p><p className="mt-1 text-sm font-bold capitalize">{listing.condition.replace("-", " ")}</p></div>
              <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</p><p className="mt-1 text-sm font-bold">{listing.category?.name ?? "Other"}</p></div>
              <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Location</p><p className="mt-1 flex items-center gap-1 text-sm font-bold"><MapPin className="size-3.5 text-brand" />{listing.location}</p></div>
              <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Listed</p><p className="mt-1 text-sm font-bold">{formatDate(listing.createdAt)}</p></div>
            </div>
          </div>
          {reputation && reputation.reviews.length > 0 && (
            <div className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="text-lg font-extrabold">Recent seller reviews</h2><p className="mt-1 text-xs text-muted-foreground">Feedback from completed AdolBodol purchases.</p></div>
                <div className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-2 text-sm font-black text-brand"><Star className="size-4 fill-current" />{reputation.averageRating?.toFixed(1)} <span className="text-xs font-semibold">({reputation.total})</span></div>
              </div>
              <div className="mt-4 divide-y divide-border">{reputation.reviews.slice(0, 4).map((review) => <article key={review.id} className="py-3 first:pt-0 last:pb-0"><div className="flex items-center justify-between gap-3"><p className="text-xs font-extrabold">{review.reviewerName}</p><span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600"><Star className="size-3 fill-current" />{review.rating}/5</span></div><p className="mt-1 text-sm leading-6 text-muted-foreground">{review.comment}</p><p className="mt-1 text-[10px] text-muted-foreground">{formatDate(review.createdAt)}</p></article>)}</div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[1.6rem] border border-border bg-card p-5 shadow-sm sm:p-6">
            <p className="text-[11px] font-black uppercase tracking-[.16em] text-brand">{listing.category?.name ?? "Marketplace"}</p>
            <h1 className="mt-2 text-2xl font-black leading-tight tracking-[-.04em] sm:text-3xl">{listing.title}</h1>
            <p className="mt-4 text-3xl font-black tracking-tight text-brand">{formatTaka(listing.price)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{listing.views} views</span><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{listing.location}</span></div>
            <div className="mt-6 flex gap-2"><div className="flex-1"><BuyNowButton listingId={listing.id} /></div><WishlistButton listingId={listing.id} initiallySaved={initiallySaved} /></div>
            <div className="mt-6 rounded-xl bg-secondary/70 p-4"><p className="flex items-center gap-2 text-xs font-extrabold"><ShieldCheck className="size-4 text-brand" />Shop with confidence</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Only approved listings are shown publicly. Complete payment through the secure checkout flow and confirm delivery after receiving your item.</p></div>
          </div>
          <div className="mt-4 rounded-2xl border border-border bg-card p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Seller</p>
            <div className="mt-3 flex items-center gap-3"><div className="grid size-11 place-items-center rounded-full bg-brand/10 text-base font-black text-brand">{(listing.seller?.name ?? "A").slice(0, 1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-sm font-extrabold">{listing.seller?.name ?? "AdolBodol seller"}</p><p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><BadgeCheck className="size-3.5 text-brand" />Approved seller</p>{reputation && <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-600"><Star className="size-3 fill-current" />{reputation.averageRating === null ? "New seller" : `${reputation.averageRating.toFixed(1)} from ${reputation.total} reviews`}</p>}</div></div>
          </div>
        </aside>
      </div>
    </section>
  );
}
