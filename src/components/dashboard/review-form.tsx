"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/ui/toast";

export function ReviewForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState("5");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await apiFetch("/api/reviews", { method: "POST", body: JSON.stringify({ orderId, rating: Number(rating), comment: String(form.get("comment") ?? "").trim() }) });
      toast.add({ type: "success", title: "Review submitted", description: "Thank you for sharing your experience." });
      router.refresh();
    } catch (error) {
      toast.add({ type: "error", title: "Could not submit review", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
    <h2 className="font-extrabold">Review this purchase</h2>
    <p className="mt-1 text-xs text-muted-foreground">Your feedback helps other community members buy with confidence.</p>
    <label className="mt-4 block text-xs font-bold">Rating</label>
    <select value={rating} onChange={(e) => setRating(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm sm:max-w-48"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select>
    <label className="mt-4 block text-xs font-bold">Comment</label>
    <textarea name="comment" required minLength={5} maxLength={1000} rows={4} placeholder="Describe the product and your experience…" className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm" />
    <button disabled={busy} className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-extrabold text-white disabled:opacity-60">{busy ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}Submit review</button>
  </form>;
}
