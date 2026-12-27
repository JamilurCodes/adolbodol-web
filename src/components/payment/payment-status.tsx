"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  RotateCw,
  ShieldAlert,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import { toast } from "@/components/ui/toast";

type ResultOrder = {
  id: string;
  listingTitle: string;
  amount: number;
  status: string;
  paymentStatus: string;
};
type ResultPayment = { transactionId?: string | null; method?: string; status?: string } | null;
type StatusResponse = {
  order?: ResultOrder | null;
  payment?: ResultPayment;
  verified?: boolean;
  stripeStatus?: string | null;
  paymentStatus?: string | null;
  final?: boolean;
  cancelled?: boolean;
};

type Phase = "checking" | "paid" | "pending" | "failed" | "expired" | "cancelled" | "error";

const MAX_STATUS_CHECKS = 6;
const POLL_INTERVAL_MS = 2500;

export function PaymentStatus({ sessionId, orderId: initialOrderId }: { sessionId?: string; orderId?: string }) {
  const hasReference = Boolean(sessionId || initialOrderId);
  const [phase, setPhase] = useState<Phase>(hasReference ? "checking" : "error");
  const [message, setMessage] = useState(
    hasReference ? "" : "The return URL did not include a payment reference. Open your orders page to check the latest status.",
  );
  const [order, setOrder] = useState<ResultOrder>();
  const [transactionId, setTransactionId] = useState("");
  const [retry, setRetry] = useState(0);
  const [retryingCheckout, setRetryingCheckout] = useState(false);

  useEffect(() => {
    if (!sessionId && !initialOrderId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, ms);
      });

    const applyStatus = (result: StatusResponse) => {
      if (result.order) setOrder(result.order);
      if (result.payment?.transactionId) setTransactionId(result.payment.transactionId);
      const stripeStatus = result.stripeStatus ?? null;
      const orderStatus = result.order?.status ?? "";
      const orderPaymentStatus = result.order?.paymentStatus ?? "";

      if (result.verified || orderPaymentStatus === "paid" || result.paymentStatus === "paid") {
        setPhase("paid");
        setMessage("");
        return "paid" as const;
      }
      if (orderStatus === "cancelled") {
        setPhase("cancelled");
        setMessage("This order was cancelled before payment completed. No charge was recorded by AdolBodol.");
        return "cancelled" as const;
      }
      if (orderPaymentStatus === "refunded") {
        setPhase("failed");
        setMessage("This payment was refunded by the marketplace. Open your order for the latest details.");
        return "refunded" as const;
      }
      if (stripeStatus === "expired" || orderPaymentStatus === "expired") {
        setPhase("expired");
        setMessage("The Stripe Checkout session expired before payment completed. If the order is still pending, you can retry checkout from it.");
        return "expired" as const;
      }
      if (orderPaymentStatus === "failed" && result.final) {
        setPhase("failed");
        setMessage("Payment was not completed. You can retry checkout if the order is still pending.");
        return "failed" as const;
      }
      if (result.final) {
        setPhase("failed");
        setMessage("Stripe did not confirm this payment. Check your order details or contact support if you believe you were charged.");
        return "failed" as const;
      }
      return "pending" as const;
    };

    const run = async () => {
      let currentOrderId = initialOrderId;
      let sawPending = false;

      if (sessionId) {
        try {
          const verified = await apiFetch<StatusResponse>("/api/payments/verify", {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          });
          if (!active) return;
          if (verified.order?.id) currentOrderId = verified.order.id;
          const state = applyStatus(verified);
          if (state === "paid" || state === "cancelled" || state === "refunded" || state === "expired" || state === "failed") return;
          sawPending = true;
        } catch (error) {
          if (!active) return;
          if (!currentOrderId) {
            setPhase("error");
            setMessage(
              `${error instanceof Error ? error.message : "We could not verify this payment."} Your sign-in session is still active, so you can safely try again.`,
            );
            return;
          }
        }
      }

      if (!currentOrderId) {
        setPhase("error");
        setMessage("We could not find the order for this payment. Open your orders page to check the latest status.");
        return;
      }

      try {
        for (let attempt = 0; attempt < MAX_STATUS_CHECKS; attempt += 1) {
          if (!active) return;
          const result = await apiFetch<StatusResponse>(`/api/payments/status/${encodeURIComponent(currentOrderId)}`);
          if (!active) return;
          const state = applyStatus(result);
          if (state !== "pending") return;
          sawPending = true;
          if (attempt < MAX_STATUS_CHECKS - 1) await wait(POLL_INTERVAL_MS);
        }
        if (!active) return;
        setPhase("pending");
        setMessage(
          "Stripe has not confirmed this payment yet. Your order stays pending until server-side verification succeeds. You can check again safely.",
        );
      } catch (error) {
        if (!active) return;
        if (sawPending) {
          setPhase("pending");
          setMessage(
            "We could not refresh the latest payment status right now. Your order has not been marked as paid. Try again in a moment.",
          );
        } else {
          setPhase("error");
          setMessage(
            error instanceof Error
              ? error.message
              : "We could not verify this payment right now. Your sign-in session is still active, so you can retry safely.",
          );
        }
      }
    };

    void run();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, initialOrderId, retry]);

  const checkAgain = () => {
    setPhase("checking");
    setMessage("");
    setRetry((value) => value + 1);
  };

  const retryCheckout = async () => {
    if (!order || order.status !== "pending") return;
    setRetryingCheckout(true);
    try {
      const result = await apiFetch<{ checkoutUrl: string }>(`/api/orders/${encodeURIComponent(order.id)}/checkout`, {
        method: "POST",
      });
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      const description = error instanceof Error ? error.message : "Please try again.";
      setRetryingCheckout(false);
      toast.add({ type: "error", title: "Could not restart checkout", description });
    }
  };

  const canRetryPayment = Boolean(order && order.status === "pending" && order.paymentStatus !== "paid");

  if (phase === "checking") {
    return (
      <section className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-10">
        <LoaderCircle className="mx-auto size-10 animate-spin text-brand" />
        <h1 className="mt-4 text-2xl font-black">Verifying your payment</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          AdolBodol is checking the Checkout Session directly with Stripe and polling the order status. Your order updates only after server-side verification.
        </p>
      </section>
    );
  }

  if (phase === "paid") {
    return (
      <section className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-10">
        <CheckCircle2 className="mx-auto size-11 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-black">Payment confirmed</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Your payment has been verified securely. The seller can now prepare your order.
        </p>
        {order ? (
          <div className="mx-auto mt-5 max-w-md rounded-xl bg-secondary p-4 text-left">
            <p className="font-extrabold">{order.listingTitle}</p>
            <p className="mt-1 text-sm font-black text-brand">{formatTaka(order.amount)}</p>
            {transactionId ? <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">Transaction: {transactionId}</p> : null}
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {order ? (
            <Link href={`/dashboard/user/orders/${order.id}`} className="inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white">
              View your order
            </Link>
          ) : null}
          <Link href="/dashboard/user/orders" className="inline-flex items-center rounded-xl border border-border px-5 py-3 text-sm font-bold">
            My orders
          </Link>
        </div>
      </section>
    );
  }

  const isPending = phase === "pending";
  const icon = isPending ? (
    <Clock3 className="size-6" />
  ) : phase === "cancelled" || phase === "failed" ? (
    <XCircle className="size-6" />
  ) : phase === "expired" ? (
    <ShieldAlert className="size-6" />
  ) : (
    <TriangleAlert className="size-6" />
  );
  const heading =
    phase === "pending"
      ? "Payment not confirmed yet"
      : phase === "failed"
        ? "Payment was not completed"
        : phase === "expired"
          ? "Checkout session expired"
          : phase === "cancelled"
            ? "Order cancelled"
            : "We could not verify your payment";

  return (
    <section className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-10">
      <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">{icon}</div>
      <h1 className="mt-4 text-2xl font-black">{heading}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{message}</p>
      {order ? (
        <div className="mx-auto mt-5 max-w-md rounded-xl bg-secondary p-4 text-left">
          <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <CreditCard className="size-3.5" /> {order.listingTitle}
          </p>
          <p className="mt-1 text-sm font-black text-brand">{formatTaka(order.amount)}</p>
          <p className="mt-1 text-[11px] capitalize text-muted-foreground">
            Order: {order.status} · Payment: {order.paymentStatus}
            {transactionId ? ` · Transaction: ${transactionId}` : ""}
          </p>
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={checkAgain} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white">
          <RotateCw className="size-4" />Check again
        </button>
        {canRetryPayment ? (
          <button
            type="button"
            onClick={() => void retryCheckout()}
            disabled={retryingCheckout}
            className="inline-flex items-center gap-2 rounded-xl border border-brand/30 px-5 py-3 text-sm font-bold text-brand disabled:opacity-50"
          >
            {retryingCheckout ? <LoaderCircle className="size-4 animate-spin" /> : <RotateCw className="size-4" />}
            Retry payment
          </button>
        ) : null}
        {order ? (
          <Link href={`/dashboard/user/orders/${order.id}`} className="inline-flex items-center rounded-xl border border-border px-5 py-3 text-sm font-bold">
            Order details
          </Link>
        ) : null}
        <Link href="/dashboard/user/orders" className="inline-flex items-center rounded-xl border border-border px-5 py-3 text-sm font-bold">
          My orders
        </Link>
      </div>
      {phase === "failed" || phase === "expired" || phase === "error" ? (
        <p className="mx-auto mt-4 max-w-md text-[11px] leading-5 text-muted-foreground">
          If you were charged but this page does not confirm it, keep the transaction reference and contact support. Your sign-in session has not been cleared.
        </p>
      ) : null}
    </section>
  );
}
