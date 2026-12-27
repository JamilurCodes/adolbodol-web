"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, LoaderCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

type Notice = { id: string; title: string; message: string; href?: string; readAt?: string | null; createdAt: string };

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => {
    setLoading(true);
    setReloadKey((value) => value + 1);
  };

  useEffect(() => {
    let active = true;
    apiFetch<{ notifications: Notice[]; unreadCount: number }>("/api/me/notifications")
      .then((result) => {
        if (!active) return;
        setItems(result.notifications);
        setUnread(result.unreadCount);
      })
      .catch(() => {
        /* Private dashboard can still work when notifications are unavailable. */
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function markRead(item: Notice) {
    if (item.readAt) return;
    try {
      await apiFetch(`/api/me/notifications/${item.id}/read`, { method: "PATCH" });
      setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry)));
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      /* Leave notification unread so the member can retry. */
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className="relative grid size-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition hover:text-brand"
      >
        <Bell className="size-4" />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-black leading-5 text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-30 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          <header className="flex items-center justify-between border-b border-border p-4">
            <span className="text-sm font-extrabold">Notifications</span>
            <button type="button" onClick={reload} className="text-[11px] font-bold text-brand">Refresh</button>
          </header>
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-8 text-xs text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" />Loading…
            </div>
          ) : items.length === 0 ? (
            <p className="p-8 text-center text-xs text-muted-foreground">You are all caught up.</p>
          ) : (
            <div className="max-h-96 divide-y divide-border overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className={`p-4 ${item.readAt ? "" : "bg-brand/5"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold">{item.title}</p>
                    {!item.readAt ? (
                      <button type="button" onClick={() => void markRead(item)} aria-label="Mark as read" title="Mark as read" className="shrink-0 rounded-md p-1 text-brand hover:bg-brand/10">
                        <Check className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.message}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-muted-foreground">{formatDate(item.createdAt)}</span>
                    {item.href ? (
                      <Link href={item.href} onClick={() => { void markRead(item); setOpen(false); }} className="text-[10px] font-extrabold text-brand hover:underline">
                        Open
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
