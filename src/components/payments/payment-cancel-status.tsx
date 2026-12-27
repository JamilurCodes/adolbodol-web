"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

type State = "checking" | "released" | "paid" | "unavailable" | "no-order";

export function PaymentCancelStatus({ orderId }: { orderId?: string }) {
  const [state, setState] = useState<State>(orderId ? "checking" : "no-order");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    void apiFetch<{ cancelled: boolean; verified?: boolean }>(`/api/payments/cancel/${encodeURIComponent(orderId)}`, { method: "POST" })
      .then((result) => {
        if (!active) return;
        setState(result.verified ? "paid" : "released");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState("unavailable");
        setMessage(error instanceof Error ? error.message : "We could not update the payment attempt.");
      });
    return () => { active = false; };
  }, [orderId]);

  if (state === "no-order") {
    return <p className="mt-4 text-xs text-muted-foreground">No order reference was provided. Your orders page can show the latest payment status.</p>;
  }
  if (state === "checking") {
    return <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground"><LoaderCircle className="size-3.5 animate-spin" /> Securely closing the unpaid checkout session…</p>;
  }
  if (state === "paid") {
    return <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300"><ShieldCheck className="size-4" /> Stripe confirmed payment. Open your order to see the updated status.</p>;
  }
  if (state === "unavailable") {
    return <p role="status" className="mt-4 text-xs leading-5 text-amber-700 dark:text-amber-300">{message} Your login session has not been cleared. The order can be checked again from your dashboard.</p>;
  }
  return <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-brand" /> The unpaid Stripe session is closed. You can safely retry checkout from your order page.</p>;
}
