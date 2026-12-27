"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, LoaderCircle, RefreshCw, ShieldAlert, Trash2, X } from "lucide-react";
import { API_URL, apiFetch, getApiToken } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { toast } from "@/components/ui/toast";

type Row = Record<string, unknown>;
type Mode =
  | "seller-listings"
  | "buyer-orders"
  | "seller-orders"
  | "user-reviews"
  | "user-wishlist"
  | "admin-users"
  | "admin-sellers"
  | "admin-applications"
  | "admin-listings"
  | "admin-orders"
  | "admin-payments"
  | "admin-reviews";

const isRecord = (value: unknown): value is Row => Boolean(value && typeof value === "object" && !Array.isArray(value));
const str = (value: unknown) => (typeof value === "string" ? value : "");
const asNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};
const hasValue = (value: unknown) => value !== undefined && value !== null && value !== "";
const actionButton =
  "inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-[11px] font-extrabold transition hover:bg-secondary disabled:opacity-50";

function getTitle(row: Row) {
  return str(row.title) || str(row.listingTitle) || str(row.businessName) || str(row.name) || str(row.transactionId) || "Marketplace record";
}

function getSubtitle(row: Row) {
  const applicant = isRecord(row.applicant) ? row.applicant : {};
  const buyer = isRecord(row.buyer) ? row.buyer : {};
  const seller = isRecord(row.seller) ? row.seller : {};
  const people = [str(buyer.name) || str(buyer.email), str(seller.businessName) || str(seller.name) || str(seller.email)].filter(Boolean);
  return (
    str(row.email) ||
    str(applicant.email) ||
    (people.length ? people.join(" · ") : "") ||
    str(row.description) ||
    str(row.comment) ||
    str(row.location) ||
    (isRecord(row.category) ? str(row.category.name) : "") ||
    ""
  );
}

function badgeClass(status: string, banned: boolean) {
  if (banned || ["rejected", "failed", "cancelled", "removed"].includes(status)) {
    return "bg-rose-50 text-rose-700 dark:bg-rose-900/25 dark:text-rose-300";
  }
  if (["approved", "paid", "delivered", "shipped", "active"].includes(status)) {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300";
  }
  return "bg-amber-50 text-amber-800 dark:bg-amber-900/25 dark:text-amber-300";
}

export function ResourcePanel({
  title,
  description,
  endpoint,
  resourceKey,
  mode,
  emptyLabel = "Nothing to show yet.",
  paginationBase,
}: {
  title: string;
  description?: string;
  endpoint: string;
  resourceKey: string;
  mode: Mode;
  emptyLabel?: string;
  paginationBase?: { path: string; query: Record<string, string> };
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [pagination, setPagination] = useState<{ page: number; totalPages: number; totalResults: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => {
    setLoading(true);
    setError("");
    setReloadKey((value) => value + 1);
  };

  useEffect(() => {
    let active = true;
    apiFetch<Record<string, unknown>>(endpoint)
      .then((result) => {
        if (!active) return;
        const list = result[resourceKey];
        setRows(Array.isArray(list) ? list.filter(isRecord) : []);
        const nextPagination = isRecord(result.pagination) ? result.pagination : null;
        if (nextPagination && typeof nextPagination.page === "number" && typeof nextPagination.totalPages === "number") {
          setPagination({
            page: nextPagination.page,
            totalPages: nextPagination.totalPages,
            totalResults: typeof nextPagination.totalResults === "number" ? nextPagination.totalResults : 0,
          });
        } else {
          setPagination(null);
        }
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : "Could not load data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, resourceKey, reloadKey]);

  const openPrivateDocument = async (documentId: string) => {
    const tab = window.open("about:blank", "_blank");
    try {
      const token = await getApiToken();
      const response = await fetch(`${API_URL}/api/uploads/documents/${encodeURIComponent(documentId)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) throw new Error("The private document could not be opened.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      if (tab) tab.location.href = url;
      else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener";
        anchor.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (caught) {
      tab?.close();
      toast.add({
        type: "error",
        title: "Could not open document",
        description: caught instanceof Error ? caught.message : "Please try again.",
      });
    }
  };

  const run = async (row: Row, action: string) => {
    const id = str(row.id) || str(row._id);
    if (!id) return;

    if (action === "ban" && !window.confirm(`Ban this account? The user will immediately lose access to protected marketplace features.`)) return;
    if (action === "unban" && !window.confirm("Unban this account? They will regain access to their role's dashboard features.")) return;
    if (action === "delete") {
      const message = mode === "admin-listings"
        ? "Remove this listing from the public marketplace? Existing order records keep their listing snapshot."
        : "Delete this record? This action cannot be undone.";
      if (!window.confirm(message)) return;
    }
    if (action === "remove-listing" && !window.confirm("Remove this listing from public search? Existing order records are preserved.")) return;
    if (action === "promote" && !window.confirm("Promote this buyer to an approved seller account?")) return;
    if (action === "refund" && !window.confirm("Start a Stripe refund for this order?")) return;
    if (mode === "buyer-orders" && action === "delivered" && !window.confirm("Confirm that you received this item? This marks the order as delivered.")) return;
    if (mode === "buyer-orders" && action === "cancel" && !window.confirm("Cancel this unpaid order? The listing reservation will be released and this order cannot be paid later.")) return;

    setBusyId(id);
    try {
      if (mode === "seller-listings" && action === "delete") await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      if (mode === "buyer-orders" && action === "retry") {
        const result = await apiFetch<{ checkoutUrl: string }>(`/api/orders/${id}/checkout`, { method: "POST" });
        window.location.assign(result.checkoutUrl);
        return;
      }
      if (mode === "buyer-orders" && action === "delivered") {
        await apiFetch(`/api/orders/mine/${id}/delivered`, { method: "PATCH" });
      }
      if (mode === "buyer-orders" && action === "cancel") {
        await apiFetch(`/api/orders/mine/${id}/cancel`, { method: "PATCH" });
      }
      if (mode === "seller-orders" && action === "shipped") await apiFetch(`/api/orders/seller/${id}/ship`, { method: "PATCH" });
      if ((mode === "admin-users" || mode === "admin-sellers") && (action === "ban" || action === "unban")) {
        await apiFetch(`/api/admin/users/${id}/ban`, { method: "PATCH", body: JSON.stringify({ banned: action === "ban" }) });
      }
      if (mode === "admin-users" && action === "promote") await apiFetch(`/api/admin/users/${id}/promote`, { method: "PATCH" });
      if (mode === "admin-sellers" && (action === "approve" || action === "reject")) {
        await apiFetch(`/api/admin/sellers/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }) });
      }
      if (mode === "admin-applications" && (action === "approve" || action === "reject")) {
        await apiFetch(`/api/applications/admin/${id}`, { method: "PATCH", body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }) });
      }
      if (mode === "admin-listings" && (action === "approve" || action === "reject")) {
        await apiFetch(`/api/admin/listings/${id}`, { method: "PATCH", body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }) });
      }
      if (mode === "admin-listings" && action === "feature") {
        await apiFetch(`/api/admin/listings/${id}`, { method: "PATCH", body: JSON.stringify({ isFeatured: row.isFeatured !== true }) });
      }
      if (mode === "admin-listings" && (action === "delete" || action === "remove-listing")) {
        await apiFetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      }
      if (mode === "admin-orders" && action === "refund") {
        const result = await apiFetch<{ refund: { status: string }; message?: string }>(`/api/admin/orders/${id}/refund`, { method: "POST" });
        toast.add({
          type: result.refund.status === "succeeded" ? "success" : "info",
          title: result.refund.status === "succeeded" ? "Refund completed" : "Refund processing",
          description: result.message ?? `Stripe refund status: ${result.refund.status}.`,
        });
        reload();
        return;
      }
      if (mode === "admin-orders" && action === "refresh-refund") {
        const result = await apiFetch<{ refund: { status: string } }>(`/api/admin/orders/${id}/refund-status`);
        toast.add({ type: result.refund.status === "succeeded" ? "success" : "info", title: "Refund status checked", description: `Stripe reports: ${result.refund.status}.` });
        reload();
        return;
      }
      if (mode === "admin-reviews" && action === "delete") await apiFetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (mode === "user-wishlist" && action === "remove") await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
      toast.add({ type: "success", title: "Updated", description: "Your change has been saved." });
      reload();
    } catch (caught) {
      toast.add({
        type: "error",
        title: "Action failed",
        description: caught instanceof Error ? caught.message : "Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const pageHref = (page: number) => {
    if (!paginationBase) return "#";
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(paginationBase.query)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(page));
    return `${paginationBase.path}?${params.toString()}`;
  };

  return (
    <section className="rounded-2xl border border-border bg-card shadow-sm">
      <header className="flex flex-col justify-between gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-extrabold">{title}</h2>
          {description ? <p className="mt-1 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        <button type="button" onClick={reload} disabled={loading} className={actionButton}>
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />Refresh
        </button>
      </header>
      {loading ? (
        <div className="flex items-center justify-center gap-2 px-6 py-14 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />Loading marketplace data…
        </div>
      ) : error ? (
        <div className="px-6 py-12 text-center">
          <ShieldAlert className="mx-auto size-7 text-amber-600" />
          <p className="mt-3 text-sm font-bold">Could not load this section</p>
          <p className="mt-1 text-xs text-muted-foreground">{error}</p>
          <button type="button" onClick={reload} className="mt-4 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white">Try again</button>
        </div>
      ) : rows.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-bold">{emptyLabel}</p>
          <p className="mt-1 text-xs text-muted-foreground">New activity will appear here as the marketplace grows.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {rows.map((row, index) => {
            const id = str(row.id) || str(row._id) || String(index);
            const status = str(row.status) || str(row.sellerStatus) || str(row.paymentStatus);
            const isBanned = row.isBanned === true;
            const amount = hasValue(row.price) ? row.price : row.amount;
            const seller = isRecord(row.seller) ? row.seller : {};
            const applicant = isRecord(row.applicant) ? row.applicant : {};
            const busy = busyId === id;
            const subtitle = getSubtitle(row);
            const condition = str(row.condition);
            const transactionId = str(row.transactionId);
            const createdAt = str(row.createdAt);
            const statusText = isBanned ? "banned" : status.replaceAll("-", " ");
            return (
              <article key={id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-extrabold">{getTitle(row)}</h3>
                    {status ? (
                      <span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${badgeClass(status, isBanned)}`}>
                        {isBanned ? (mode === "admin-sellers" ? `banned · ${status}` : "banned") : statusText}
                      </span>
                    ) : null}
                  </div>
                  {subtitle ? <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle}</p> : null}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                    {amount !== undefined && amount !== null && amount !== "" ? <span className="font-extrabold text-brand">{formatTaka(asNumber(amount))}</span> : null}
                    {condition ? <span className="capitalize">{condition.replaceAll("-", " ")}</span> : null}
                    {row.views !== undefined ? <span>{asNumber(row.views)} views</span> : null}
                    {createdAt ? <span>{formatDate(createdAt)}</span> : null}
                    {hasValue(row.rating) ? <span>Rating {asNumber(row.rating)}/5</span> : null}
                    {transactionId ? <span className="max-w-52 truncate">{transactionId}</span> : null}
                    {hasValue(row.email) && isRecord(applicant) && str(applicant.email) ? <span>Applicant: {str(applicant.email)}</span> : null}
                    {isRecord(seller) && str(seller.name) && !subtitle ? <span>Seller: {str(seller.name)}</span> : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {mode === "seller-listings" && (
                    <>
                      <Link href={`/dashboard/seller/listings/${id}/edit`} className={actionButton}>Edit <ArrowUpRight className="size-3" /></Link>
                      {status !== "removed" ? (
                        <button type="button" disabled={busy} onClick={() => void run(row, "delete")} className={`${actionButton} text-rose-600`}>
                          <Trash2 className="size-3.5" />Delete
                        </button>
                      ) : null}
                    </>
                  )}
                  {mode === "buyer-orders" && (
                    <>
                      <Link href={`/dashboard/user/orders/${id}`} className={actionButton}>Details <ArrowUpRight className="size-3" /></Link>
                      {status === "pending" && str(row.paymentStatus) !== "paid" ? (
                        <>
                          <button type="button" disabled={busy} onClick={() => void run(row, "retry")} className={`${actionButton} border-brand/25 text-brand`}>Retry payment</button>
                          <button type="button" disabled={busy} onClick={() => void run(row, "cancel")} className={`${actionButton} text-rose-600`}>Cancel order</button>
                        </>
                      ) : null}
                      {status === "shipped" && str(row.paymentStatus) === "paid" ? (
                        <button type="button" disabled={busy} onClick={() => void run(row, "delivered")} className={`${actionButton} border-brand/25 text-brand`}>
                          <Check className="size-3.5" />Confirm delivery
                        </button>
                      ) : null}
                    </>
                  )}
                  {mode === "seller-orders" && (
                    <>
                      {status === "confirmed" && str(row.paymentStatus) === "paid" ? (
                        <button type="button" disabled={busy} onClick={() => void run(row, "shipped")} className={`${actionButton} border-brand/25 text-brand`}>Mark shipped</button>
                      ) : null}
                    </>
                  )}
                  {mode === "admin-users" && (
                    <>
                      <Link href={`/dashboard/admin/users/${id}`} className={actionButton}>View details <ArrowUpRight className="size-3" /></Link>
                      {row.role === "user" ? <button type="button" disabled={busy} onClick={() => void run(row, "promote")} className={`${actionButton} text-brand`}>Promote to seller</button> : null}
                      {row.role !== "admin" ? (
                        <button type="button" disabled={busy} onClick={() => void run(row, isBanned ? "unban" : "ban")} className={actionButton}>
                          {isBanned ? "Unban user" : "Ban user"}
                        </button>
                      ) : null}
                    </>
                  )}
                  {mode === "admin-applications" && str(row.nidOrDocument) ? (
                    <button type="button" onClick={() => void openPrivateDocument(str(row.nidOrDocument))} className={actionButton}>View private document</button>
                  ) : null}
                  {mode === "admin-sellers" && (
                    <>
                      <Link href={`/dashboard/admin/users/${id}`} className={actionButton}>View account <ArrowUpRight className="size-3" /></Link>
                      {status === "pending" && str(row.sellerStatus) === "pending" ? (
                        <>
                          <button type="button" disabled={busy} onClick={() => void run(row, "approve")} className={`${actionButton} text-emerald-700`}><Check className="size-3.5" />Approve</button>
                          <button type="button" disabled={busy} onClick={() => void run(row, "reject")} className={`${actionButton} text-rose-600`}><X className="size-3.5" />Reject</button>
                        </>
                      ) : null}
                      <button type="button" disabled={busy} onClick={() => void run(row, isBanned ? "unban" : "ban")} className={`${actionButton} ${isBanned ? "" : "text-rose-600"}`}>
                        {isBanned ? "Unban seller" : "Ban seller"}
                      </button>
                    </>
                  )}
                  {mode === "admin-applications" && str(row.status) === "pending" && (
                    <>
                      <button type="button" disabled={busy} onClick={() => void run(row, "approve")} className={`${actionButton} text-emerald-700`}><Check className="size-3.5" />Approve</button>
                      <button type="button" disabled={busy} onClick={() => void run(row, "reject")} className={`${actionButton} text-rose-600`}><X className="size-3.5" />Reject</button>
                    </>
                  )}
                  {mode === "admin-listings" && status === "pending" && (
                    <>
                      <button type="button" disabled={busy} onClick={() => void run(row, "approve")} className={`${actionButton} text-emerald-700`}>Approve</button>
                      <button type="button" disabled={busy} onClick={() => void run(row, "reject")} className={`${actionButton} text-rose-600`}>Reject</button>
                    </>
                  )}
                  {mode === "admin-listings" && status !== "removed" && (
                    <>
                      <button type="button" disabled={busy} onClick={() => void run(row, "feature")} className={actionButton}>{row.isFeatured === true ? "Unfeature" : "Feature"}</button>
                      <button type="button" disabled={busy} onClick={() => void run(row, "remove-listing")} className={`${actionButton} text-rose-600`}><Trash2 className="size-3.5" />Remove</button>
                    </>
                  )}
                  {mode === "admin-orders" && <Link href={`/dashboard/admin/orders/${id}`} className={actionButton}>Details <ArrowUpRight className="size-3" /></Link>}
                  {mode === "admin-orders" && str(row.paymentStatus) === "paid" && status !== "refunded" ? (
                    <button type="button" disabled={busy} onClick={() => void run(row, "refund")} className={`${actionButton} text-rose-600`}>Refund</button>
                  ) : null}
                  {mode === "admin-orders" && str(row.refundStatus) === "pending" ? (
                    <button type="button" disabled={busy} onClick={() => void run(row, "refresh-refund")} className={actionButton}>Check refund</button>
                  ) : null}
                  {mode === "admin-reviews" && (
                    <button type="button" disabled={busy} onClick={() => void run(row, "delete")} className={`${actionButton} text-rose-600`}><Trash2 className="size-3.5" />Remove</button>
                  )}
                  {mode === "user-wishlist" && (
                    <>
                      <Link href={`/listings/${id}`} className={actionButton}>View item</Link>
                      <button type="button" disabled={busy} onClick={() => void run(row, "remove")} className={`${actionButton} text-rose-600`}>Remove</button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {paginationBase && pagination && pagination.totalPages > 1 ? (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 text-xs">
          <p className="text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages} · {pagination.totalResults} total results
          </p>
          <div className="flex gap-2">
            {pagination.page > 1 ? (
              <Link href={pageHref(pagination.page - 1)} className="rounded-lg border border-border px-3 py-2 font-bold transition hover:bg-secondary">
                Previous
              </Link>
            ) : null}
            {pagination.page < pagination.totalPages ? (
              <Link href={pageHref(pagination.page + 1)} className="rounded-lg border border-border px-3 py-2 font-bold transition hover:bg-secondary">
                Next
              </Link>
            ) : null}
          </div>
        </footer>
      ) : null}
    </section>
  );
}
