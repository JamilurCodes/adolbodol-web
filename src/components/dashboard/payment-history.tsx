"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CreditCard, LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { formatOrderPrice } from "@/lib/order-format";

type Row = Record<string, unknown>;
type Payment = {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
  listingTitle?: string;
  orderStatus?: string | null;
  buyer?: { name?: string; email?: string } | null;
  seller?: { name?: string; businessName?: string; email?: string } | null;
};

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asPayment(row: Row): Payment {
  const buyer = row.buyer && typeof row.buyer === "object" ? (row.buyer as Payment["buyer"]) : null;
  const seller = row.seller && typeof row.seller === "object" ? (row.seller as Payment["seller"]) : null;
  return {
    id: asString(row.id) || asString(row._id),
    orderId: asString(row.orderId),
    transactionId: asString(row.transactionId),
    amount: Number(row.amount) || 0,
    currency: asString(row.currency) || "bdt",
    method: asString(row.method) || "unknown",
    status: asString(row.status) || "unknown",
    createdAt: asString(row.createdAt),
    listingTitle: asString(row.listingTitle),
    orderStatus: asString(row.orderStatus) || null,
    buyer,
    seller,
  };
}

function statusClass(status: string) {
  if (status === "paid") return "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300";
  if (status === "failed") return "bg-rose-50 text-rose-700 dark:bg-rose-900/25 dark:text-rose-300";
  if (status === "refunded") return "bg-sky-50 text-sky-700 dark:bg-sky-900/25 dark:text-sky-300";
  return "bg-amber-50 text-amber-800 dark:bg-amber-900/25 dark:text-amber-300";
}

function money(amount: number, currency: string) {
  return currency.toLowerCase() === "bdt" ? formatTaka(amount) : formatOrderPrice(amount, currency);
}

function personLabel(person: Payment["buyer"] | Payment["seller"]) {
  if (!person) return "—";
  if ("businessName" in person && person.businessName) return person.businessName;
  return person.name || person.email || "—";
}

export function PaymentHistory({
  title,
  description,
  endpoint,
  context,
}: {
  title: string;
  description?: string;
  endpoint: string;
  context: "buyer" | "seller" | "admin";
}) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => {
    setLoading(true);
    setError("");
    setReloadKey((value) => value + 1);
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ payments?: unknown }>(endpoint)
      .then((result) => {
        if (!active) return;
        const list = Array.isArray(result.payments) ? result.payments : [];
        setPayments(list.filter((item): item is Row => Boolean(item && typeof item === "object" && !Array.isArray(item))).map(asPayment));
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : "Could not load payment history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, reloadKey]);

  return (
    <section className="rounded-2xl border border-border bg-card shadow-sm">
      <header className="flex flex-col justify-between gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-extrabold">{title}</h2>
          {description ? <p className="mt-1 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-border px-3 py-2 text-xs font-bold transition hover:bg-secondary disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />Refresh
        </button>
      </header>

      {loading ? (
        <div className="flex items-center justify-center gap-2 px-6 py-14 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />Loading payment history…
        </div>
      ) : error ? (
        <div className="px-6 py-12 text-center">
          <ShieldAlert className="mx-auto size-7 text-amber-600" />
          <p className="mt-3 text-sm font-bold">Could not load payment history</p>
          <p className="mt-1 text-xs text-muted-foreground">{error}</p>
          <button type="button" onClick={reload} className="mt-4 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white">Try again</button>
        </div>
      ) : payments.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <CreditCard className="mx-auto size-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-bold">No payments to show yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {context === "buyer" ? "Paid and attempted checkouts will appear here." : context === "seller" ? "Payments for your orders will appear here once buyers check out." : "Marketplace payment attempts will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 p-4 sm:p-5 lg:grid-cols-2">
          {payments.map((payment, index) => {
            const key = payment.id || `${payment.transactionId}-${index}`;
            const orderLink = context === "buyer" ? `/dashboard/user/orders/${payment.orderId}` : context === "admin" ? `/dashboard/admin/orders/${payment.orderId}` : "";
            return (
              <article key={key} className="rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{payment.listingTitle || "Marketplace payment"}</p>
                    <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">Transaction: {payment.transactionId || "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-brand">{money(payment.amount, payment.currency)}</p>
                    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${statusClass(payment.status)}`}>
                      {payment.status}
                    </span>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Order ID</dt>
                    <dd className="mt-0.5 break-all font-mono text-[11px]">
                      {orderLink ? (
                        <Link href={orderLink} className="inline-flex items-center gap-1 font-bold text-brand hover:underline">
                          {payment.orderId || "—"}<ArrowUpRight className="size-3" />
                        </Link>
                      ) : payment.orderId || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Method</dt>
                    <dd className="mt-0.5 font-bold capitalize">{payment.method}</dd>
                  </div>
                  {context !== "buyer" ? (
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Buyer</dt>
                      <dd className="mt-0.5 truncate font-semibold">{personLabel(payment.buyer)}</dd>
                    </div>
                  ) : null}
                  {context === "admin" ? (
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Seller</dt>
                      <dd className="mt-0.5 truncate font-semibold">{personLabel(payment.seller)}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Date</dt>
                    <dd className="mt-0.5 font-semibold">{payment.createdAt ? formatDate(payment.createdAt) : "—"}</dd>
                  </div>
                  {payment.orderStatus ? (
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Order status</dt>
                      <dd className="mt-0.5 font-semibold capitalize">{payment.orderStatus.replaceAll("-", " ")}</dd>
                    </div>
                  ) : null}
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
