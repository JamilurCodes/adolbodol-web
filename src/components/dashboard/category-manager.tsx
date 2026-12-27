"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, LoaderCircle, Pencil, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { listingImageSrc } from "@/lib/url";
import { toast } from "@/components/ui/toast";
import type { Category } from "@/types/listing";

const field = "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-brand/20";
type Draft = { name: string; description: string; image: string; isActive: boolean };

export function CategoryManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({ name: "", description: "", image: "", isActive: true });

  const reload = () => {
    setLoading(true);
    setReloadKey((value) => value + 1);
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ categories: Category[] }>("/api/categories/admin/all")
      .then((result) => {
        if (active) setItems(result.categories);
      })
      .catch((caught: unknown) => {
        if (active) {
          toast.add({ type: "error", title: "Could not load categories", description: caught instanceof Error ? caught.message : "Try again." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          description: String(data.get("description") ?? "").trim(),
          image: String(data.get("image") ?? "").trim(),
          isActive: data.get("isActive") === "on",
        }),
      });
      form.reset();
      toast.add({ type: "success", title: "Category created" });
      reload();
    } catch (caught) {
      toast.add({ type: "error", title: "Could not create category", description: caught instanceof Error ? caught.message : "Try again." });
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: Category) {
    setEditingId(item.id);
    setDraft({ name: item.name, description: item.description ?? "", image: item.image ?? "", isActive: item.isActive !== false });
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function saveEdit(item: Category) {
    if (draft.name.trim().length < 2) {
      toast.add({ type: "error", title: "Category name is too short", description: "Use at least 2 characters." });
      return;
    }
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: draft.name.trim(),
          description: draft.description.trim(),
          image: draft.image.trim(),
          isActive: draft.isActive,
        }),
      });
      setEditingId(null);
      toast.add({ type: "success", title: "Category updated" });
      reload();
    } catch (caught) {
      toast.add({ type: "error", title: "Update failed", description: caught instanceof Error ? caught.message : "Try again." });
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(item: Category) {
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${item.id}`, { method: "PATCH", body: JSON.stringify({ isActive: !(item.isActive !== false) }) });
      toast.add({ type: "success", title: item.isActive !== false ? "Category deactivated" : "Category activated" });
      reload();
    } catch (caught) {
      toast.add({ type: "error", title: "Update failed", description: caught instanceof Error ? caught.message : "Try again." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: Category) {
    if (!window.confirm(`Delete “${item.name}”? Categories used by listings cannot be deleted.`)) return;
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${item.id}`, { method: "DELETE" });
      toast.add({ type: "success", title: "Category deleted" });
      reload();
    } catch (caught) {
      toast.add({ type: "error", title: "Delete failed", description: caught instanceof Error ? caught.message : "Deactivate it if listings still use it." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={add} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="font-extrabold">Add a category</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input className={field} required minLength={2} maxLength={60} name="name" placeholder="Category name" />
          <input className={field} name="image" type="url" placeholder="Image URL (optional)" />
          <textarea className={`${field} h-20 py-2 sm:col-span-2`} name="description" maxLength={300} placeholder="Short description" />
          <label className="inline-flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-[var(--brand)]" />
            Show this category publicly (active)
          </label>
        </div>
        <button type="submit" disabled={busy} className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-extrabold text-white disabled:opacity-50">
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}Add category
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <header className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="font-extrabold">All categories</h2>
            <p className="mt-1 text-xs text-muted-foreground">Edit category details or deactivate categories that still have listings attached.</p>
          </div>
          <button type="button" onClick={reload} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold">
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />Refresh
          </button>
        </header>
        {loading ? (
          <div className="flex justify-center p-10"><LoaderCircle className="size-5 animate-spin" /></div>
        ) : items.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => {
              const editing = editingId === item.id;
              return (
                <article key={item.id} className="p-4">
                  {editing ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        void saveEdit(item);
                      }}
                      className="grid gap-3 sm:grid-cols-2"
                    >
                      <label className="text-xs font-bold">
                        Name
                        <input className={`${field} mt-1`} required minLength={2} maxLength={60} value={draft.name} onChange={(event) => setDraft((value) => ({ ...value, name: event.target.value }))} />
                      </label>
                      <label className="text-xs font-bold">
                        Image URL
                        <input className={`${field} mt-1`} type="url" value={draft.image} onChange={(event) => setDraft((value) => ({ ...value, image: event.target.value }))} placeholder="https://…" />
                      </label>
                      <label className="text-xs font-bold sm:col-span-2">
                        Description
                        <textarea className={`${field} mt-1 h-20 py-2`} maxLength={300} value={draft.description} onChange={(event) => setDraft((value) => ({ ...value, description: event.target.value }))} />
                      </label>
                      <label className="inline-flex items-center gap-2 text-sm font-semibold">
                        <input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft((value) => ({ ...value, isActive: event.target.checked }))} className="size-4 accent-[var(--brand)]" />
                        Active (visible to the public)
                      </label>
                      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
                        <button type="button" disabled={busy} onClick={cancelEdit} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-bold"><X className="size-3.5" />Cancel</button>
                        <button type="submit" disabled={busy} className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50">
                          {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}Save changes
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <Image src={listingImageSrc(item.image)} alt="" width={56} height={56} unoptimized className="size-14 shrink-0 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="font-bold">{item.name}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.description || item.slug}</p>
                          {item.image ? <p className="mt-1 truncate text-[10px] text-muted-foreground">Image: {item.image}</p> : <p className="mt-1 text-[10px] text-muted-foreground">No image set — placeholder shown publicly.</p>}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${item.isActive !== false ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300" : "bg-secondary text-muted-foreground"}`}>
                          {item.isActive !== false ? "active" : "inactive"}
                        </span>
                        <button type="button" disabled={busy} onClick={() => startEdit(item)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-bold"><Pencil className="size-3.5" />Edit</button>
                        <button type="button" disabled={busy} onClick={() => void toggleActive(item)} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-bold"><Save className="size-3.5" />{item.isActive !== false ? "Deactivate" : "Activate"}</button>
                        <button type="button" disabled={busy} onClick={() => void remove(item)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700"><Trash2 className="size-3.5" />Delete</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
