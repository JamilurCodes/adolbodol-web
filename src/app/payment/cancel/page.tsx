import Link from "next/link";
import { CreditCard, RotateCw } from "lucide-react";
import { PaymentCancelStatus } from "@/components/payments/payment-cancel-status";
import { getDashboardSession } from "@/lib/dashboard";

export const metadata = { title: "Checkout cancelled" };

export default async function PaymentCancelPage({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const { order_id: orderId } = await searchParams;
  const query = new URLSearchParams();
  if (orderId) query.set("order_id", orderId);
  const queryString = query.toString();
  await getDashboardSession(`/payment/cancel${queryString ? `?${queryString}` : ""}`);
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-12 sm:px-8">
      <section className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <CreditCard className="mx-auto size-10 text-brand" />
        <h1 className="mt-4 text-2xl font-black">Checkout was cancelled</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">No payment is treated as successful until AdolBodol verifies it directly with Stripe. Your sign-in session remains active.</p>
        <PaymentCancelStatus orderId={orderId} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {orderId && <Link href={`/dashboard/user/orders/${encodeURIComponent(orderId)}`} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white"><RotateCw className="size-4" />View pending order</Link>}
          <Link href="/dashboard/user/orders" className="inline-flex items-center rounded-xl border border-border px-5 py-3 text-sm font-bold">My orders</Link>
          <Link href="/listings" className="inline-flex items-center rounded-xl border border-border px-5 py-3 text-sm font-bold">Continue browsing</Link>
        </div>
      </section>
    </main>
  );
}
