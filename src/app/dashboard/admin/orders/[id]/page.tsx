import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, PackageCheck } from "lucide-react";
import { formatDate, formatTaka } from "@/lib/format";
import { serverApiFetch } from "@/lib/server-api";
import { listingImageSrc } from "@/lib/url";

type Person = { name?: string; businessName?: string; email?: string; phone?: string; address?: string } | null;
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
  buyer: Person;
  seller: Person;
};
type Payment = {
  id: string;
  transactionId?: string;
  stripeSessionId?: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
};

export const metadata = { title: "Order details" };

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data: { order: Order; payments: Payment[] };
  try {
    data = await serverApiFetch(`/api/admin/orders/${encodeURIComponent(id)}`);
  } catch {
    notFound();
  }
  const { order } = data;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/admin/orders" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-brand">
        <ArrowLeft className="size-4" />Back to orders
      </Link>
      <header>
        <p className="text-xs font-black uppercase tracking-widest text-brand">Admin order record</p>
        <h1 className="mt-2 text-3xl font-black">{order.listingTitle}</h1>
        <p className="mt-1 break-all text-xs text-muted-foreground">Order #{order.id}</p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src={listingImageSrc(order.listingImage)}
              alt={order.listingTitle}
              width={120}
              height={120}
              unoptimized
              className="size-20 rounded-xl object-cover"
            />
            <div>
              <p className="text-2xl font-black text-brand">{formatTaka(order.amount)}</p>
              <p className="mt-1 text-xs text-muted-foreground">Created {formatDate(order.createdAt)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold capitalize">{order.status}</span>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold capitalize">{order.paymentStatus}</span>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-secondary/60 p-4">
            <h2 className="font-extrabold">Buyer</h2>
            <p className="mt-2 text-sm">{order.buyer?.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">{order.buyer?.email || ""}</p>
            <p className="mt-1 text-xs text-muted-foreground">{order.buyer?.phone || ""}</p>
          </div>
          <div className="rounded-xl bg-secondary/60 p-4">
            <h2 className="font-extrabold">Seller</h2>
            <p className="mt-2 text-sm">{order.seller?.businessName || order.seller?.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">{order.seller?.email || ""}</p>
            <p className="mt-1 text-xs text-muted-foreground">{order.seller?.phone || ""}</p>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-border p-4">
          <h2 className="font-extrabold">Shipping address</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{order.shippingAddress}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card">
        <header className="flex items-center gap-2 border-b border-border p-5 font-extrabold">
          <CreditCard className="size-4 text-brand" />Payment attempts
        </header>
        {data.payments.length ? (
          <div className="divide-y divide-border">
            {data.payments.map((payment) => (
              <article key={payment.id} className="grid gap-2 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-bold">{payment.method.toUpperCase()} · {payment.status}</p>
                  <p className="mt-1 break-all text-[11px] text-muted-foreground">
                    {payment.transactionId || payment.stripeSessionId || "Awaiting transaction reference"}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-sm font-black">{formatTaka(payment.amount)}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">No payment attempts are recorded.</p>
        )}
      </section>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <PackageCheck className="size-4" />Payment state is synchronized only after server-side Stripe verification.
      </p>
    </div>
  );
}
