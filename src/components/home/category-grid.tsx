import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CarFront, House, Laptop, Shirt, Sofa, Sparkles, Baby, Dumbbell } from "lucide-react";
import { listingImageSrc } from "@/lib/url";
import type { Category } from "@/types/listing";

const categoryIcons = [Laptop, Sofa, CarFront, BookOpen, Shirt, House, Dumbbell, Baby, Sparkles];
const colors = [
  "bg-[#e6f0e8] text-[#176b5b]",
  "bg-[#fff0d9] text-[#9a6326]",
  "bg-[#e5edf7] text-[#496b94]",
  "bg-[#f1e8f5] text-[#815e90]",
  "bg-[#f9e5e1] text-[#a4584d]",
  "bg-[#e9eee0] text-[#667b44]",
];

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">Find your next good thing</p>
          <h2 className="mt-2 text-3xl font-black tracking-[-.045em] sm:text-4xl">Browse by category</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">A little bit of everything, all in one community.</p>
        </div>
        <Link href="/categories" className="inline-flex items-center gap-2 text-sm font-extrabold text-brand hover:underline">
          See all categories <ArrowUpRight className="size-4" />
        </Link>
      </div>
      {categories.length ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 9).map((category, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            const image = category.image ? listingImageSrc(category.image, "") : "";
            return (
              <Link
                key={category.id}
                href={`/listings?categoryId=${category.id}`}
                className="group rounded-2xl border border-border bg-card p-3 transition hover:-translate-y-1 hover:border-brand/35 hover:shadow-lg"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
                  {image ? (
                    <Image
                      src={image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className={`grid size-full place-items-center ${colors[index % colors.length]}`}>
                      <Icon className="size-7" />
                    </span>
                  )}
                </span>
                <span className="mt-3 block text-sm font-extrabold">{category.name}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {category.description?.slice(0, 52) || "Explore available finds"}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand">
                  Explore <ArrowUpRight className="size-3" />
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          Categories are getting ready. Please check back soon.
        </p>
      )}
    </section>
  );
}
