const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}` : "") ||
  process.env.BETTER_AUTH_URL?.trim() ||
  "http://localhost:3000";
export const SITE_URL = configuredSiteUrl.replace(/\/+$/, "");
export const SITE_NAME = "AdolBodol";
export const SITE_TAGLINE = "Good things find new homes";
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SITE_DESCRIPTION = "A community marketplace to discover, buy and sell pre-owned goods with more confidence.";
