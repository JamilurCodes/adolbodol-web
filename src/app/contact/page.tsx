import Link from "next/link";
import { ClipboardList, Mail, MapPin, MessageCircle, Phone, ShieldQuestion } from "lucide-react";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, HAS_DIRECT_CONTACT } from "@/lib/contact";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8 lg:py-20">
      <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">We are here to help</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-.05em] sm:text-5xl">Let&apos;s talk.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
        Need help with an order, seller application or listing? Use the secure area of your account so the right details are available to you.
      </p>

      <div className="mt-9 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-border bg-card p-6">
          <ClipboardList className="size-6 text-brand" />
          <h2 className="mt-4 font-extrabold">Order support</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Check your payment, shipping address and delivery progress.</p>
          <Link href="/dashboard/user/orders" className="mt-4 inline-block text-sm font-bold text-brand">Go to my orders</Link>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <ShieldQuestion className="size-6 text-brand" />
          <h2 className="mt-4 font-extrabold">Seller support</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Track seller verification and listing moderation decisions.</p>
          <Link href="/dashboard/user/become-seller" className="mt-4 inline-block text-sm font-bold text-brand">Seller applications</Link>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <MessageCircle className="size-6 text-brand" />
          <h2 className="mt-4 font-extrabold">Shopping help</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Ask the AdolBodol Assistant about listings, buying, selling and platform steps.</p>
          <Link href="/listings" className="mt-4 inline-block text-sm font-bold text-brand">Browse the marketplace</Link>
        </article>
      </div>

      {HAS_DIRECT_CONTACT ? (
        <section className="mt-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-extrabold">Direct contact</h2>
          <p className="mt-1 text-xs text-muted-foreground">These contact details are configured by the AdolBodol team for this deployment.</p>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {CONTACT_EMAIL ? (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-brand" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand hover:underline">{CONTACT_EMAIL}</a>
              </li>
            ) : null}
            {CONTACT_PHONE ? (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-brand" />
                <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`} className="font-semibold text-brand hover:underline">{CONTACT_PHONE}</a>
              </li>
            ) : null}
            {CONTACT_ADDRESS ? (
              <li className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                <span className="text-muted-foreground">{CONTACT_ADDRESS}</span>
              </li>
            ) : null}
          </ul>
        </section>
      ) : (
        <p className="mt-8 text-xs leading-5 text-muted-foreground">
          For order-specific questions, sign in and open the relevant order so your payment and delivery details are available while you review it.
        </p>
      )}
    </section>
  );
}
