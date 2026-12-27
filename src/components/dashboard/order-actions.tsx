"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, LoaderCircle, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/ui/toast";

const baseButton =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition disabled:opacity-50";

export function BuyerOrderActions({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"" | "delivered" | "cancel" | "payment">("");

  const canMarkDelivered = status === "shipped" && paymentStatus === "paid";
  const canCancel = status === "pending" && paymentStatus !== "paid";
  const canRetryPayment = status === "pending" && paymentStatus !== "paid";

  if (!canMarkDelivered && !canCancel && !canRetryPayment) return null;

  const markDelivered = async () => {
    if (!window.confirm("Confirm that you received this item? This marks the order as delivered and lets you review the purchase.")) return;
    setBusy("delivered");
    try {
      await apiFetch(`/api/orders/mine/${encodeURIComponent(orderId)}/delivered`, { method: "PATCH" });
      toast.add({ type: "success", title: "Delivery confirmed", description: "The seller has been notified that you received the item." });
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not confirm delivery",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy("");
    }
  };

  const cancelOrder = async () => {
    if (!window.confirm("Cancel this unpaid order? The listing reservation will be released and this order cannot be paid later.")) return;
    setBusy("cancel");
    try {
      await apiFetch(`/api/orders/mine/${encodeURIComponent(orderId)}/cancel`, { method: "PATCH" });
      toast.add({ type: "success", title: "Order cancelled", description: "The listing reservation has been released." });
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not cancel order",
        description: error instanceof Error ? error.message : "Please refresh and try again.",
      });
      router.refresh();
    } finally {
      setBusy("");
    }
  };

  const retryPayment = async () => {
    setBusy("payment");
    try {
      const result = await apiFetch<{ checkoutUrl: string }>(`/api/orders/${encodeURIComponent(orderId)}/checkout`, { method: "POST" });
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not start payment",
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setBusy("");
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-extrabold">Order actions</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Delivery is confirmed by the buyer after the seller marks the order as shipped. Unpaid pending orders can be cancelled safely.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {canMarkDelivered ? (
          <button type="button" onClick={() => void markDelivered()} disabled={Boolean(busy)} className={`${baseButton} bg-brand text-white hover:bg-brand-dark`}>
            {busy === "delivered" ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
            Mark as Delivered
          </button>
        ) : null}
        {canRetryPayment ? (
          <button type="button" onClick={() => void retryPayment()} disabled={Boolean(busy)} className={`${baseButton} border border-brand/30 text-brand hover:bg-brand/5`}>
            {busy === "payment" ? <LoaderCircle className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
            Retry payment
          </button>
        ) : null}
        {canCancel ? (
          <button type="button" onClick={() => void cancelOrder()} disabled={Boolean(busy)} className={`${baseButton} border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/30`}>
            {busy === "cancel" ? <LoaderCircle className="size-4 animate-spin" /> : <XCircle className="size-4" />}
            Cancel Order
          </button>
        ) : null}
      </div>
      {status === "shipped" && paymentStatus !== "paid" ? (
        <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">This order cannot be marked delivered until its payment is verified as paid.</p>
      ) : null}
    </section>
  );
}
