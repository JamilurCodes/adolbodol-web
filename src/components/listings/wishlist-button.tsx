"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth.client";
import { toast } from "@/components/ui/toast";
export function WishlistButton({ listingId, initiallySaved = false }: { listingId: string; initiallySaved?: boolean }) {
  const router = useRouter(); const [saved, setSaved] = useState(initiallySaved); const [busy, setBusy] = useState(false); const { data: session } = authClient.useSession();
  const toggle = async () => { if (!session) { router.push(`/sign-in?callbackURL=${encodeURIComponent(`/listings/${listingId}`)}`); return; } setBusy(true); try { if (saved) await apiFetch(`/api/wishlist/${listingId}`, { method: "DELETE" }); else await apiFetch(`/api/wishlist/${listingId}`, { method: "POST" }); setSaved(!saved); toast.add({ type: "success", title: saved ? "Removed from saved items" : "Saved for later", description: saved ? "This listing was removed from your wishlist." : "You can find it in your dashboard wishlist." }); } catch (error) { toast.add({ type: "error", title: "Could not update wishlist", description: error instanceof Error ? error.message : "Please try again." }); } finally { setBusy(false); } };
  return <button type="button" onClick={toggle} disabled={busy} aria-pressed={saved} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-bold transition hover:bg-secondary disabled:opacity-50"><Heart className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />{saved ? "Saved" : "Save"}</button>;
}
