import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { BuyerOrderActions } from "@/components/dashboard/order-actions";
import { ReviewForm } from "@/components/dashboard/review-form";
import { serverApiFetch } from "@/lib/server-api";
import { formatDate, formatTaka } from "@/lib/format";
import { listingImageSrc } from "@/lib/url";

type TimelineEntry = { status: string; at: string };
type Payment = {
  id?: string;
  transactionId?: string | null;
  stripeSessionId?: string | null;
  amount?: number;
  currency?: string;
  method?: string;
  status?: string;
  createdAt?: string;
};
type Order = {
  id: string;
  listingTitle: string;
  listingImage?: string | null;
  amount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  timeline?: TimelineEntry[];
  seller?: { name: string; businessName?: string | null; email: string; image?: string | null } | null;
  payment?: Payment | null;
  review?: { rating: number; comment: string; createdAt?: string } | null;
};

export const metadata = { title: "Order details" };

const steps = ["pending", "confirmed", "shipped", "delivered"] as const;

const timelineLabels: Record<string, string> = {
  pending: "Order placed — awaiting payment",
  confirmed: "Payment confirmed by the server",
  shipped: "Seller marked the order as shipped",
  delivered: "Buyer confirmed delivery",
  cancelled: "Order cancelled",
  failed: "Payment attempt failed",
  expired: "Checkout session expired",
};

function statusClass(value: string) {
  if (["paid", "delivered", "confirmed"].includes(value)) return "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300";
  if (["cancelled", "failed", "rejected", "removed"].includes(value)) return "bg-rose-50 text-rose-700 dark:bg-rose-900/25 dark:text-rose-300";
  if (value === "shipped") return "bg-sky-50 text-sky-700 dark:bg-sky-900/25 dark:text-sky-300";
  return "bg-amber-50 text-amber-800 dark:bg-amber-900/25 dark:text-amber-300";
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let order: Order;
  let payments: Payment[] = [];
  try {
    const data = await serverApiFetch<{ order: Order; payments?: Payment[] }>(`/api/orders/mine/${encodeURIComponent(id)}`);
    order = data.order;
    payments = data.payments ?? [];
  } catch {
    notFound();
  }

  const timeline: TimelineEntry[] = order.timeline?.length
    ? order.timeline
    : [
        { status: "pending", at: order.createdAt },
        ...(order.status !== "pending" ? [{ status: order.status, at: order.updatedAt }] : []),
      ];
  const latestPayment = order.payment ?? payments[payments.length - 1] ?? null;
  const current = steps.indexOf(order.status as (typeof steps)[number]);
  const cancelled = order.status === "cancelled";

  return (
    <div className="space-y-6">
      <Link href="/dashboard/user/orders" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-brand">
        <ArrowLeft className="size-4" />Back to orders
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-brand">Order details</p>
          <h1 className="mt-2 text-3xl font-black">{order.listingTitle}</h1>
          <p className="mt-1 break-all text-xs text-muted-foreground">Order #{order.id}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(order.status)}`}>{order.status}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(order.paymentStatus)}`}>Payment: {order.paymentStatus}</span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="grid gap-5 sm:grid-cols-[120px_1fr]">
              <Image
                src={listingImageSrc(order.listingImage)}
                alt={order.listingTitle}
                width={160}
                height={160}
                unoptimized
                className="size-28 rounded-xl object-cover"
              />
              <div>
                <p className="text-2xl font-black text-brand">{formatTaka(order.amount)}</p>
                <p className="mt-2 text-xs text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-brand" />{order.shippingAddress}</span>
                </div>
              </div>
            </div>
            <div className="mt-5 rounded-xl bg-secondary/60 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Seller</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-extrabold">
                {order.seller?.businessName || order.seller?.name || "Community seller"}
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand"><BadgeCheck className="size-3.5" />Approved seller</span>
              </p>
              {order.seller?.businessName && order.seller?.name ? <p className="mt-1 text-xs text-muted-foreground">{order.seller.name}</p> : null}
              {order.seller?.email ? <p className="mt-0.5 break-all text-xs text-muted-foreground">{order.seller.email}</p> : null}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-extrabold">Order timeline</h2>
            {cancelled ? (
              <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-900/25 dark:text-rose-300">
                <XCircle className="size-4" />This order was cancelled and cannot be paid later.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {steps.map((step, index) => (
                  <div key={step} className={`rounded-xl p-3 ${index <= current ? "bg-brand/10 text-brand" : "bg-secondary text-muted-foreground"}`}>
                    <div className="flex items-center gap-2">
                      {index < 2 ? <CheckCircle2 className="size-4" /> : index === 2 ? <Truck className="size-4" /> : <Package className="size-4" />}
                      <span className="text-xs font-extrabold capitalize">{step}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ol className="mt-5 space-y-3 border-l-2 border-border pl-4">
              {timeline.map((entry, index) => (
                <li key={`${entry.status}-${entry.at}-${index}`} className="relative">
                  <span className="absolute -left-[1.42rem] top-1.5 size-2.5 rounded-full bg-brand ring-4 ring-card" />
                  <p className="text-sm font-bold capitalize">{timelineLabels[entry.status] ?? entry.status.replaceAll("-", " ")}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{formatDateTime(entry.at)}</p>
                </li>
              ))}
            </ol>
          </section>

          {order.paymentStatus === "paid" && order.status === "delivered" ? (
            order.review ? (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="font-extrabold">Your review</h2>
                <p className="mt-2 text-xs font-bold text-amber-600">{order.review.rating} / 5</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{order.review.comment}</p>
                {order.review.createdAt ? <p className="mt-2 text-[11px] text-muted-foreground">Submitted {formatDateTime(order.review.createdAt)}</p> : null}
              </section>
            ) : <ReviewForm orderId={order.id} />
          ) : null}
        </div>

        <aside className="space-y-6">
          <BuyerOrderActions orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-extrabold"><CreditCard className="size-4 text-brand" />Payment details</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Payment status</dt>
                <dd className="mt-1 font-bold capitalize">{order.paymentStatus}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Payment method</dt>
                <dd className="mt-1 font-bold capitalize">{latestPayment?.method ? latestPayment.method.replaceAll("-", " ") : "Not started"}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Transaction ID</dt>
                <dd className="mt-1 break-all font-mono text-[11px]">
                  {latestPayment?.transactionId || (latestPayment?.stripeSessionId ? `Session: ${latestPayment.stripeSessionId}` : "No transaction reference yet")}
                </dd>
              </div>
              {latestPayment?.createdAt ? (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Latest attempt</dt>
                  <dd className="mt-1 font-semibold">{formatDateTime(latestPayment.createdAt)}</dd>
                </div>
              ) : null}
            </dl>
            {payments.length > 1 ? (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Payment attempts</p>
                <ul className="mt-2 space-y-2">
                  {payments.map((payment, index) => (
                    <li key={payment.id ?? `${payment.transactionId ?? "payment"}-${index}`} className="rounded-xl bg-secondary/60 px-3 py-2 text-[11px]">
                      <span className="font-bold capitalize">{payment.status ?? "unknown"}</span>
                      <span className="text-muted-foreground"> · {payment.method ? payment.method.replaceAll("-", " ") : "unknown"} · {payment.createdAt ? formatDate(payment.createdAt) : "—"}</span>
                      <span className="mt-0.5 block break-all font-mono text-[10px] text-muted-foreground">{payment.transactionId || payment.stripeSessionId || "No reference"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-4 flex items-center gap-2 text-[11px] leading-5 text-muted-foreground">
              <Clock3 className="size-3.5 shrink-0 text-brand" />
              Payment is confirmed only by server-side Stripe verification; a browser redirect alone never marks an order paid.
            </p>
            <Link href="/dashboard/user/payments" className="mt-3 inline-flex text-xs font-bold text-brand hover:underline">View all payment history</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
