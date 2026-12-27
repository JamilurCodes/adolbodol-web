import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { isPasswordValid } from "@/lib/password";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db(process.env.MONGODB_DB_NAME ?? "adolbodol");
const authUrl = process.env.BETTER_AUTH_URL;
const trustedOrigins = [authUrl, ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? [])]
  .map((origin) => origin?.trim().replace(/\/+$/, ""))
  .filter((origin): origin is string => Boolean(origin));

function normaliseImage(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new APIError("BAD_REQUEST", { message: "Profile image must be an http(s) URL." });
  try {
    const url = new URL(value.trim());
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch { /* rejected below */ }
  throw new APIError("BAD_REQUEST", { message: "Profile image must be an http(s) URL." });
}
function normaliseName(value: unknown) {
  if (typeof value !== "string") return undefined;
  const name = value.trim().slice(0, 80);
  if (!name) throw new APIError("BAD_REQUEST", { message: "Name cannot be empty." });
  return name;
}

export const auth = betterAuth({
  baseURL: authUrl,
  trustedOrigins,
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 128 },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? {
      google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET },
    } : {}),
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = (ctx.body as { password?: unknown } | undefined)?.password;
      if (typeof password !== "string" || !isPasswordValid(password)) {
        throw new APIError("BAD_REQUEST", { message: "Use at least 6 characters, including one uppercase and one lowercase letter." });
      }
    }),
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, defaultValue: "pending", input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // A public signup can only choose buyer or seller; admin is never accepted from client input.
          const role = user.role === "seller" ? "seller" : "user";
          return { data: {
            ...user, role, sellerStatus: role === "seller" ? "pending" : undefined,
            isBanned: false, name: normaliseName(user.name) ?? user.name,
            image: normaliseImage(user.image),
            businessName: typeof user.businessName === "string" ? user.businessName.trim().slice(0, 120) : undefined,
          } };
        },
      },
      update: {
        before: async (data, context) => {
          const currentUser = context?.context.session?.user;
          if (currentUser?.isBanned) throw new APIError("FORBIDDEN", { message: "Your account has been suspended. Contact support for help." });
          const currentRole = currentUser?.role;
          const updates: Record<string, unknown> = {};
          if (data.role !== undefined) updates.role = currentRole === "seller" || currentRole === "admin" ? currentRole : "user";
          if (data.name !== undefined) updates.name = normaliseName(data.name);
          if (data.image !== undefined) updates.image = normaliseImage(data.image) ?? "";
          if (data.businessName !== undefined && currentRole === "seller") updates.businessName = String(data.businessName).trim().slice(0, 120);
          if (data.businessDescription !== undefined && currentRole === "seller") updates.businessDescription = String(data.businessDescription).trim().slice(0, 1200);
          return Object.keys(updates).length ? { data: updates } : undefined;
        },
      },
    },
  },
  plugins: [jwt({ jwt: { issuer: authUrl, audience: authUrl } })],
  database: mongodbAdapter(db, { client }),
});
