import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf, Quote, Star } from "lucide-react";
import { Hero } from "@/components/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyChoose } from "@/components/home/why-choose";
import { Reveal } from "@/components/home/reveal";
import { ListingCard } from "@/components/listings/listing-card";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { CategoryCardsSkeleton, FeaturedSectionSkeleton } from "@/components/skeletons";
import { publicApiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Category, Listing } from "@/types/listing";

export const metadata: Metadata = { alternates: { canonical: "/" } };

type Testimonial = {
  id: string;
  rating: number;
  comment: string;
  listingTitle: string;
  reviewerName: string;
  createdAt: string;
};

async function FeaturedListings() {
  const { items } = await publicApiFetch<{ items: Listing[] }>("/api/listings/featured").catch(() => ({ items: [] }));
  return (
    <section className="mx-auto w-full max-w-7xl px-5 pt-16 sm:px-8 lg:pt-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.18em] text-brand">
            <Leaf className="size-3.5" /> Freshly listed
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-[-.045em] sm:text-4xl">Good finds, looking for a new home</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Discover approved products from sellers in the community.</p>
        </div>
        <Link href="/listings" className="inline-flex items-center gap-2 text-sm font-extrabold text-brand hover:underline">
          Browse all listings <ArrowUpRight className="size-4" />
        </Link>
      </div>
      {items.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 8).map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="font-extrabold">The first great finds are on their way.</p>
          <p className="mt-2 text-sm text-muted-foreground">Approved listings will appear here once sellers publish their items.</p>
          <Link href="/sign-up" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">
            Join the community <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </section>
  );
}

async function CategorySection() {
  const { categories } = await publicApiFetch<{ categories: Category[] }>("/api/categories").catch(() => ({ categories: [] }));
  return <CategoryGrid categories={categories} />;
}

function TestimonialsSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-36 rounded bg-black/8" />
        <div className="h-9 w-80 max-w-full rounded bg-black/8" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-44 rounded-2xl border border-border bg-card" />
          ))}
        </div>
      </div>
    </section>
  );
}

async function TestimonialsSection() {
  const { reviews } = await publicApiFetch<{ reviews: Testimonial[] }>("/api/reviews/testimonials").catch(() => ({ reviews: [] }));
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">From the community</p>
        <h2 className="mt-2 text-3xl font-black tracking-[-.045em] sm:text-4xl">What buyers are saying</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Reviews are shown only from verified buyers with delivered, paid orders.
        </p>
      </div>
      {reviews.length ? (
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure key={review.id} className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <Quote className="size-5 text-brand/50" />
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className={`size-3.5 ${index < review.rating ? "fill-current" : "opacity-25"}`} />
                  ))}
                </span>
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-6 text-foreground/85">&ldquo;{review.comment}&rdquo;</blockquote>
              <figcaption className="mt-5 border-t border-border pt-4">
                <p className="text-sm font-extrabold">{review.reviewerName}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Purchased {review.listingTitle}
                  {review.createdAt ? ` · ${formatDate(review.createdAt)}` : ""}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Quote className="mx-auto size-7 text-muted-foreground/50" />
          <p className="mt-3 font-extrabold">Community reviews will appear here.</p>
          <p className="mt-2 text-sm text-muted-foreground">Once buyers confirm delivery on paid orders and share feedback, their reviews will be featured.</p>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Reveal>
        <Suspense fallback={<FeaturedSectionSkeleton />}>
          <FeaturedListings />
        </Suspense>
      </Reveal>
      <Reveal delay={0.05}>
        <Suspense
          fallback={
            <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
              <div className="animate-pulse space-y-3">
                <div className="h-3 w-36 rounded bg-black/8" />
                <div className="h-9 w-72 max-w-full rounded bg-black/8" />
              </div>
              <div className="mt-8">
                <CategoryCardsSkeleton />
              </div>
            </section>
          }
        >
          <CategorySection />
        </Suspense>
      </Reveal>
      <Reveal>
        <HowItWorks />
      </Reveal>
      <Reveal>
        <WhyChoose />
      </Reveal>
      <Reveal>
        <Suspense fallback={<TestimonialsSkeleton />}>
          <TestimonialsSection />
        </Suspense>
      </Reveal>
      <Reveal>
        <section className="mx-auto max-w-7xl px-5 pb-4 sm:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#f1bd69] px-6 py-10 text-[#243c32] sm:px-10 md:flex md:items-center md:justify-between md:py-12">
            <div className="absolute -right-16 -top-24 size-72 rounded-full border-[38px] border-white/20" />
            <div className="relative max-w-2xl">
              <p className="text-[11px] font-black uppercase tracking-[.18em]">Your next chapter starts here</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-.045em] sm:text-4xl">Have something good to pass on?</h2>
              <p className="mt-3 text-sm leading-6 text-[#536457]">
                Give it a second life. Start with a seller application and let the community find it.
              </p>
            </div>
            <Link
              href="/dashboard/user/become-seller"
              className="relative mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-[#173c33] px-5 text-sm font-extrabold text-white transition hover:bg-[#245b4b] md:mt-0"
            >
              Become a seller <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </section>
      </Reveal>
      <AssistantWidget />
    </>
  );
}
