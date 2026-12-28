"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle, Save, X } from "lucide-react";
import { apiFetch, publicApiFetch } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import type { Category, Listing, ListingCondition } from "@/types/listing";

type FormState = {
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  price: string;
  location: string;
  images: string;
};

type UploadedImage = { url: string };
const initial: FormState = {
  title: "",
  description: "",
  categoryId: "",
  condition: "used",
  price: "",
  location: "",
  images: "",
};

export function ListingForm({ listingId }: { listingId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [loaded, setLoaded] = useState<FormState | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(Boolean(listingId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.all([
      publicApiFetch<{ categories: Category[] }>("/api/categories").then((result) => setCategories(result.categories)),
      listingId
        ? apiFetch<{ listing: Listing }>(`/api/listings/mine/${listingId}`).then(({ listing }) => {
            const original: FormState = {
              title: listing.title,
              description: listing.description,
              categoryId: listing.categoryId,
              condition: listing.condition,
              price: String(listing.price),
              location: listing.location,
              images: listing.images.join("\n"),
            };
            setForm(original);
            setLoaded(original);
          })
        : Promise.resolve(),
    ])
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load form data."))
      .finally(() => setLoading(false));
  }, [listingId]);

  const set = (key: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const chooseFiles = (selected: FileList | null) => {
    const nextFiles = Array.from(selected ?? []);
    if (nextFiles.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      toast.add({ type: "error", title: "Unsupported image", description: "Choose JPEG, PNG or WebP images." });
      return;
    }
    if (nextFiles.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.add({ type: "error", title: "Image is too large", description: "Each image must be 5 MB or smaller." });
      return;
    }
    const existingCount = form.images.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean).length;
    if (existingCount + nextFiles.length > 8) {
      toast.add({ type: "error", title: "Too many images", description: "A listing can contain up to 8 images." });
      return;
    }
    setFiles(nextFiles);
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls = form.images.split(/[\n,]+/).map((value) => value.trim()).filter(Boolean);
    for (const file of files) {
      const body = new FormData();
      body.append("image", file);
      const result = await apiFetch<UploadedImage>("/api/uploads", { method: "POST", body });
      urls.push(result.url);
    }
    return [...new Set(urls)];
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const images = await uploadImages();
      if (images.length === 0) {
        throw new Error("Add at least one product image by uploading a photo or pasting an image URL.");
      }
      if (images.length > 8) throw new Error("A listing can contain no more than 8 images.");
      const payload = { ...form, price: Number(form.price), images };
      if (listingId) {
        const changes: Record<string, unknown> = {};
        if (loaded) {
          if (form.title !== loaded.title) changes.title = payload.title;
          if (form.description !== loaded.description) changes.description = payload.description;
          if (form.categoryId !== loaded.categoryId) changes.categoryId = payload.categoryId;
          if (form.condition !== loaded.condition) changes.condition = payload.condition;
          if (form.price !== loaded.price) changes.price = payload.price;
          if (form.location !== loaded.location) changes.location = payload.location;
          const originalImages = loaded.images.split(/[\n,]+/).map((value) => value.trim()).filter(Boolean);
          if (files.length > 0 || JSON.stringify(images) !== JSON.stringify(originalImages)) changes.images = images;
        } else {
          Object.assign(changes, payload);
        }
        if (Object.keys(changes).length === 0) {
          toast.add({ type: "info", title: "No changes to save", description: "Update a field before saving this listing." });
          return;
        }
        await apiFetch(`/api/listings/${listingId}`, { method: "PATCH", body: JSON.stringify(changes) });
      } else {
        await apiFetch("/api/listings", { method: "POST", body: JSON.stringify(payload) });
      }
      toast.add({
        type: "success",
        title: listingId ? "Listing updated" : "Listing submitted",
        description: "Your item is waiting for admin review before appearing publicly.",
      });
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Please check your details.";
      setError(message);
      toast.add({ type: "error", title: "Could not save listing", description: message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" /> Loading listing…
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold">Listing title</span>
          <input required minLength={4} maxLength={120} value={form.title} onChange={(event) => set("title", event.target.value)} placeholder="e.g. Samsung Galaxy S22, excellent condition" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold">Description</span>
          <textarea required minLength={20} maxLength={3000} rows={5} value={form.description} onChange={(event) => set("description", event.target.value)} placeholder="Share the important details, condition, age and anything a buyer should know." className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-bold">Category</span>
          <select required value={form.categoryId} onChange={(event) => set("categoryId", event.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none">
            <option value="">Choose a category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-bold">Condition</span>
          <select value={form.condition} onChange={(event) => set("condition", event.target.value as ListingCondition)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none">
            <option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-bold">Price (৳)</span>
          <input required type="number" min="1" max="100000000" step="1" value={form.price} onChange={(event) => set("price", event.target.value)} placeholder="12000" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-bold">Location</span>
          <input required minLength={2} maxLength={120} value={form.location} onChange={(event) => set("location", event.target.value)} placeholder="Area, city" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold">Upload product photos</span>
          <span className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-secondary/30 p-4 text-center">
            <ImagePlus className="size-5 text-brand" />
            <span className="text-xs font-bold">Choose JPEG, PNG or WebP images</span>
            <span className="text-[11px] text-muted-foreground">Up to 8 photos total, maximum 5 MB each.</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => chooseFiles(event.target.files)} className="mt-2 block max-w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand file:px-3 file:py-2 file:text-xs file:font-bold file:text-white" />
          </span>
          {files.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {files.map((file) => <span key={`${file.name}-${file.size}`} className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">{file.name}<button type="button" onClick={() => setFiles((previous) => previous.filter((candidate) => candidate !== file))} aria-label={`Remove ${file.name}`}><X className="size-3" /></button></span>)}
            </div>
          )}
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold">Or add image URLs</span>
          <textarea rows={3} value={form.images} onChange={(event) => set("images", event.target.value)} placeholder="Paste one http(s) image URL per line. Existing images are kept when editing." className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" />
          <span className="mt-1 block text-[11px] text-muted-foreground">Images are displayed publicly on your listing. Do not upload private documents here.</span>
        </label>
      </div>
      {error && <p role="alert" className="mt-4 text-xs text-rose-600">{error}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="max-w-md text-xs leading-5 text-muted-foreground">New and edited listings return to pending review. They will not be visible to buyers until approved.</p>
        <button type="submit" disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-extrabold text-white hover:bg-brand-dark disabled:opacity-60">
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          {busy ? "Saving listing…" : listingId ? "Save changes" : "Submit for review"}
        </button>
      </div>
    </form>
  );
}
