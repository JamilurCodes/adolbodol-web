import { toHttpUrl } from "@/lib/url";

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";
const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() ?? "";
const address = process.env.NEXT_PUBLIC_CONTACT_ADDRESS?.trim() ?? "";

export const CONTACT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
export const CONTACT_PHONE = phone.slice(0, 40);
export const CONTACT_ADDRESS = address.slice(0, 240);

export type SocialLink = { key: "facebook" | "instagram" | "x"; label: string; href: string };

const socialCandidates: Array<{ key: SocialLink["key"]; label: string; value: string | undefined }> = [
  { key: "facebook", label: "Facebook", value: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK },
  { key: "instagram", label: "Instagram", value: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM },
  { key: "x", label: "X", value: process.env.NEXT_PUBLIC_SOCIAL_X },
];

/** Only configured, valid http(s) social URLs are rendered; nothing is invented when unset. */
export const SOCIAL_LINKS: SocialLink[] = socialCandidates.flatMap((item) => {
  const href = item.value ? toHttpUrl(item.value) : null;
  return href ? [{ key: item.key, label: item.label, href }] : [];
});

export const HAS_DIRECT_CONTACT = Boolean(CONTACT_EMAIL || CONTACT_PHONE || CONTACT_ADDRESS);
