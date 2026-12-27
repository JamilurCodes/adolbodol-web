import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { publicApiFetch } from "@/lib/api";
import { listingImageSrc } from "@/lib/url";
import type { Category } from "@/types/listing";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const { categories } = await publicApiFetch<{ categories: Category[] }>("/api/categories").catch(() => ({ categories: [] }));

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
      <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">Explore the marketplace</p>
      <h1 className="mt-2 text-3xl font-black tracking-[-.045em] sm:text-4xl">Shop by category</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        From everyday essentials to unexpected treasures, explore what the community has to offer.
      </p>
      {categories.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const image = category.image ? listingImageSrc(category.image, "") : "";
            return (
              <Link
                key={category.id}
                href={`/listings?categoryId=${category.id}`}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg"
              >
                <div className="relative h-40 overflow-hidden bg-secondary">
                  {image ? (
                    <Image
                      src={image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid size-full place-items-center bg-[#e6f0e8] text-[#176b5b]">
                      <Layers3 className="size-10" />
                    </div>
                  )}
                </div>
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold group-hover:text-brand">{category.name}</h2>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {category.description || "Explore available finds in this category."}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-1 size-5 shrink-0 text-muted-foreground transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Categories are currently unavailable.
        </p>
      )}
    </section>
  );
}
