export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="aspect-[4/3] bg-black/5" />
          <div className="space-y-3 p-4">
            <div className="h-2.5 w-20 rounded bg-black/8" />
            <div className="h-4 w-4/5 rounded bg-black/8" />
            <div className="h-3 w-full rounded bg-black/5" />
            <div className="h-3 w-2/3 rounded bg-black/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeaturedSectionSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 pt-16 sm:px-8 lg:pt-20">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-32 rounded bg-black/8" />
        <div className="h-9 w-80 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-md rounded bg-black/5" />
      </div>
      <div className="mt-8">
        <CardGridSkeleton count={8} />
      </div>
    </section>
  );
}

export function CategoryCardsSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-border bg-card p-4">
          <div className="size-12 rounded-2xl bg-black/8" />
          <div className="mt-4 h-4 w-3/4 rounded bg-black/8" />
          <div className="mt-2 h-3 w-full rounded bg-black/5" />
          <div className="mt-2 h-3 w-2/3 rounded bg-black/5" />
        </div>
      ))}
    </div>
  );
}

export function CategoryPageSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl animate-pulse px-5 py-12 sm:px-8">
      <div className="h-3 w-40 rounded bg-black/8" />
      <div className="mt-3 h-10 w-72 max-w-full rounded bg-black/8" />
      <div className="mt-4 h-4 w-full max-w-xl rounded bg-black/5" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="h-36 bg-black/5" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-1/2 rounded bg-black/8" />
              <div className="h-3 w-full rounded bg-black/5" />
              <div className="h-3 w-2/3 rounded bg-black/5" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ListingsPageSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl animate-pulse px-5 py-10 sm:px-8 lg:py-14">
      <div className="h-3 w-36 rounded bg-black/8" />
      <div className="mt-3 h-10 w-64 rounded bg-black/8" />
      <div className="mt-3 h-4 w-full max-w-xl rounded bg-black/5" />
      <div className="mt-8 h-52 rounded-2xl border border-border bg-card" />
      <div className="mt-8 flex justify-between">
        <div className="h-4 w-32 rounded bg-black/8" />
        <div className="h-4 w-24 rounded bg-black/5" />
      </div>
      <div className="mt-5">
        <CardGridSkeleton count={8} />
      </div>
    </section>
  );
}

export function ListingDetailSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl animate-pulse px-5 py-8 sm:px-8 lg:py-12">
      <div className="h-4 w-32 rounded bg-black/8" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.12fr_.88fr]">
        <div className="space-y-5">
          <div className="aspect-[4/3] rounded-[1.6rem] bg-black/5" />
          <div className="h-44 rounded-2xl border border-border bg-card" />
        </div>
        <div className="space-y-4">
          <div className="h-56 rounded-[1.6rem] border border-border bg-card" />
          <div className="h-28 rounded-2xl border border-border bg-card" />
        </div>
      </div>
    </section>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-3 w-28 rounded bg-black/8" />
        <div className="h-9 w-64 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-xl rounded bg-black/5" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl border border-border bg-card" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-64 rounded-2xl border border-border bg-card" />
        <div className="h-64 rounded-2xl border border-border bg-card" />
      </div>
    </div>
  );
}

export function ManagementPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-9 w-64 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-2xl rounded bg-black/5" />
      </div>
      <div className="h-40 rounded-2xl border border-border bg-card" />
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-16 rounded-xl bg-black/5" />
        ))}
      </div>
    </div>
  );
}
