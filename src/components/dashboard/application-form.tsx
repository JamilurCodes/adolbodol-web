"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, FileCheck2, FileUp, LoaderCircle, RotateCcw, Send, ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/ui/toast";

type Application = {
  id: string;
  businessName: string;
  businessDescription: string;
  status: string;
  createdAt: string;
  reviewedAt?: string | null;
  nidOrDocument: string;
};

export function ApplicationForm() {
  const [application, setApplication] = useState<Application | null>(null);
  const [role, setRole] = useState("");
  const [sellerStatus, setSellerStatus] = useState<string | null>(null);
  const [documentId, setDocumentId] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ application: Application | null; role: string; sellerStatus: string | null }>("/api/applications/mine")
      .then((result) => {
        if (!active) return;
        setApplication(result.application);
        setRole(result.role);
        setSellerStatus(result.sellerStatus);
        if (result.application?.nidOrDocument) setDocumentId(result.application.nidOrDocument);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const uploadDocument = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.add({ type: "error", title: "File is too large", description: "Choose a PDF or image up to 5 MB." });
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("document", file);
      const result = await apiFetch<{ documentId: string; fileName: string }>("/api/uploads/documents", { method: "POST", body: form });
      setDocumentId(result.documentId);
      setFileName(result.fileName);
      toast.add({ type: "success", title: "Document uploaded privately", description: "Only you and AdolBodol administrators can access this file." });
    } catch (error) {
      toast.add({ type: "error", title: "Document upload failed", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!documentId) {
      toast.add({ type: "error", title: "Verification document required", description: "Upload a NID or supporting PDF/image before submitting." });
      return;
    }
    const data = new FormData(event.currentTarget);
    const payload = {
      businessName: String(data.get("businessName") ?? "").trim(),
      businessDescription: String(data.get("businessDescription") ?? "").trim(),
      nidOrDocument: documentId,
    };
    setBusy(true);
    try {
      const result = await apiFetch<{ application: Application }>("/api/applications", { method: "POST", body: JSON.stringify(payload) });
      setApplication(result.application);
      setSellerStatus(null);
      toast.add({ type: "success", title: "Application submitted", description: "An admin will review your seller application." });
    } catch (error) {
      toast.add({ type: "error", title: "Could not submit application", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" />Checking your seller status…
      </div>
    );
  }

  if (role === "seller" && sellerStatus === "approved") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
        <span className="inline-grid size-11 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
          <BadgeCheck className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-extrabold text-emerald-900 dark:text-emerald-100">Your seller account is approved</h2>
        <p className="mt-2 text-sm leading-6 text-emerald-800/80 dark:text-emerald-200/80">
          Your seller workspace is ready. Create listings, manage moderation status and keep up with incoming orders.
        </p>
        <Link href="/dashboard/seller" className="mt-4 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white">
          Continue to seller dashboard
        </Link>
      </div>
    );
  }

  if (application?.status === "pending" || (role === "seller" && sellerStatus === "pending")) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/25">
        <span className="inline-grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
          <LoaderCircle className="size-5" />
        </span>
        <h2 className="mt-4 text-lg font-extrabold text-amber-950 dark:text-amber-100">Your seller application is under review</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900/80 dark:text-amber-100/80">
          {application
            ? "An administrator is reviewing the business details and verification document you submitted. You can keep browsing and buying while you wait."
            : "Your seller registration was received and is waiting for administrator approval. You can keep browsing and buying while you wait."}
        </p>
        <p className="mt-3 rounded-xl bg-white/60 px-3 py-2 text-xs font-semibold text-amber-900 dark:bg-black/10 dark:text-amber-100">
          Current status: <span className="font-black uppercase">Pending approval</span>
        </p>
      </div>
    );
  }

  const rejected = application?.status === "rejected" || sellerStatus === "rejected";

  return (
    <div className="space-y-4">
      {rejected ? (
        <div role="status" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-900 dark:bg-rose-950/25">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
              <ShieldAlert className="size-5" />
            </span>
            <div>
              <h2 className="font-extrabold text-rose-950 dark:text-rose-100">Your previous seller application was not approved</h2>
              <p className="mt-1 text-sm leading-6 text-rose-900/80 dark:text-rose-100/80">
                The administrator rejected your last application. You can update your shop details and submit a new application below. Submitting a new application is optional and does not affect your buyer account.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="grid gap-4">
          <div>
            <h2 className="text-lg font-extrabold">{rejected ? "Apply again" : "Seller application"}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Tell us what you plan to sell and upload a private verification document for admin review.</p>
          </div>
          <label>
            <span className="mb-1.5 block text-xs font-bold">Business / shop name</span>
            <input name="businessName" required minLength={2} maxLength={120} defaultValue={application?.businessName ?? ""} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" placeholder="Your shop or public seller name" />
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-bold">Business description</span>
            <textarea name="businessDescription" required minLength={20} maxLength={1200} rows={4} defaultValue={application?.businessDescription ?? ""} className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-brand/25" placeholder="Tell us what you plan to sell and how you handle buyers." />
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-bold">NID / supporting document (PDF or image)</span>
            <label className="flex min-h-20 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-secondary/40 p-4 transition hover:border-brand/50">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                {uploading ? <LoaderCircle className="size-5 animate-spin" /> : documentId ? <FileCheck2 className="size-5" /> : <FileUp className="size-5" />}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">
                  {uploading ? "Uploading securely…" : fileName || (documentId ? "Verification document uploaded" : "Choose a document")}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">Maximum 5 MB. Stored privately in the AdolBodol database.</span>
              </span>
              <input type="file" accept="application/pdf,image/*" disabled={uploading} onChange={(event) => void uploadDocument(event.target.files?.[0])} className="sr-only" />
            </label>
            {documentId ? <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">A private verification document is attached to this application.</p> : null}
          </div>
          <p className="text-xs leading-5 text-muted-foreground">Your document is not sent to a public image host. Access is restricted to you and authorized AdolBodol administrators.</p>
        </div>
        <button type="submit" disabled={busy || uploading} className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-extrabold text-white hover:bg-brand-dark disabled:opacity-60">
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : rejected ? <RotateCcw className="size-4" /> : <Send className="size-4" />}
          {rejected ? "Submit a new application" : "Submit seller application"}
        </button>
      </form>
    </div>
  );
}
