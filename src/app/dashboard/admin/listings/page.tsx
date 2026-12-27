import Link from "next/link";
import { ResourcePanel } from "@/components/dashboard/resource-panel";
import { serverApiFetch } from "@/lib/server-api";
import type { Category } from "@/types/listing";

export const metadata = { title: "Manage listings" };

const statuses = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

const sorts = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "title_asc", label: "Title: A to Z" },
];

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; categoryId?: string; sort?: string; page?: string }>;
}) {
  const params = await searchParams;
  const filters: Record<string, string> = {};
  if (params.q?.trim()) filters.q = params.q.trim();
  if (params.status?.trim()) filters.status = params.status.trim();
  if (params.categoryId?.trim()) filters.categoryId = params.categoryId.trim();
  if (params.sort?.trim()) filters.sort = params.sort.trim();
  if (params.page?.trim()) filters.page = params.page.trim();

  const endpointParams = new URLSearchParams(filters);
  const suffix = endpointParams.toString();
  const categories = await serverApiFetch<{ categories: Category[] }>("/api/categories/admin/all")
    .then((result) => result.categories)
    .catch(() => [] as Category[]);

  const paginationQuery: Record<string, string> = {};
  for (const key of ["q", "status", "categoryId", "sort"]) {
    if (filters[key]) paginationQuery[key] = filters[key];
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-black">Manage listings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Search, filter, sort and paginate listings on the server. Approve, reject, feature or soft-remove listings while preserving historical order snapshots.
        </p>
      </header>

      <form method="GET" className="grid gap-2 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-5">
        <input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search title or description"
          className="h-10 min-w-0 rounded-xl border border-border bg-background px-3 text-sm xl:col-span-2"
        />
        <select name="status" defaultValue={params.status ?? ""} className="h-10 rounded-xl border border-border bg-background px-3 text-sm">
          {statuses.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <select name="categoryId" defaultValue={params.categoryId ?? ""} className="h-10 rounded-xl border border-border bg-background px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}{category.isActive === false ? " (inactive)" : ""}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={params.sort ?? "newest"} className="h-10 rounded-xl border border-border bg-background px-3 text-sm">
          {sorts.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <div className="flex gap-2 sm:col-span-2 xl:col-span-5 xl:justify-end">
          <Link href="/dashboard/admin/listings" className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-xs font-bold text-muted-foreground hover:bg-secondary">
            Clear filters
          </Link>
          <button className="h-10 rounded-xl bg-brand px-5 text-sm font-extrabold text-white">Apply filters</button>
        </div>
      </form>

      <ResourcePanel
        title="All marketplace listings"
        description="Removed listings stay hidden from public search; existing orders keep their listing snapshots."
        endpoint={`/api/admin/listings${suffix ? `?${suffix}` : ""}`}
        resourceKey="listings"
        mode="admin-listings"
        emptyLabel="No marketplace listings match those filters."
        paginationBase={{ path: "/dashboard/admin/listings", query: paginationQuery }}
      />
    </div>
  );
}
