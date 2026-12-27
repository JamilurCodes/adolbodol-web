export const DASHBOARD_ROLES = ["user", "seller", "admin"] as const;
export type DashboardRole = (typeof DASHBOARD_ROLES)[number];
export function normalizeRole(value: unknown): DashboardRole {
  if (value === "admin" || value === "seller" || value === "vendor") return value === "vendor" ? "seller" : value;
  return "user";
}
