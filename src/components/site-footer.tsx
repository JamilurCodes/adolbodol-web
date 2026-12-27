import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { XLogo } from "@/components/icons/x-logo";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS } from "@/lib/contact";

const explore = [
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/sign-up", label: "Create account" },
  { href: "/dashboard/user/become-seller", label: "Become a seller" },
];
const company = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms of use" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-[#edf2ec] dark:bg-[#14231e]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:py-16">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            A better way to pass good things on. Discover useful pre-loved finds from people and communities around you.
          </p>
          {SOCIAL_LINKS.length ? (
            <div className="mt-5 flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.key}
                  href={social.href}
                  aria-label={social.label}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid size-9 place-items-center rounded-full border border-border text-xs font-black transition hover:bg-card"
                >
                  {social.key === "x" ? <XLogo className="size-4" /> : social.key === "facebook" ? "f" : "ig"}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <div>
          <h2 className="text-sm font-extrabold">Explore</h2>
          <ul className="mt-4 space-y-3">
            {explore.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="text-sm text-muted-foreground transition hover:text-brand">{x.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold">The company</h2>
          <ul className="mt-4 space-y-3">
            {company.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="text-sm text-muted-foreground transition hover:text-brand">{x.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-extrabold">Stay in the loop</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Get occasional updates about the marketplace and community.
          </p>
          <div className="mt-4 flex gap-2" role="group" aria-label="Newsletter preview (not connected)">
            <input
              type="email"
              aria-label="Email address"
              placeholder="Your email address"
              aria-describedby="newsletter-note"
              className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand/30"
            />
            <button type="button" disabled title="Newsletter sign-up is not connected yet" className="inline-flex h-11 cursor-not-allowed items-center gap-1 rounded-xl bg-brand px-3 text-xs font-bold text-white opacity-60">
              Join <ArrowUpRight className="size-3.5" />
            </button>
          </div>
          <p id="newsletter-note" className="mt-2 text-[11px] text-muted-foreground">Newsletter sign-up is a preview and is not connected to a mailing service yet.</p>
          <div className="mt-5 space-y-2 text-xs text-muted-foreground">
            <p className="flex items-center gap-2"><MapPin className="size-3.5 text-brand" /> Built for communities in Bangladesh</p>
            {CONTACT_EMAIL ? <p className="flex items-center gap-2"><Mail className="size-3.5 text-brand" /><a className="hover:text-brand" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p> : null}
            {CONTACT_PHONE ? <p className="flex items-center gap-2"><Phone className="size-3.5 text-brand" /><a className="hover:text-brand" href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`}>{CONTACT_PHONE}</a></p> : null}
            {CONTACT_ADDRESS ? <p className="text-xs">{CONTACT_ADDRESS}</p> : null}
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} AdolBodol. All rights reserved.</p>
          <p>Give good things another chapter.</p>
        </div>
      </div>
    </footer>
  );
}
