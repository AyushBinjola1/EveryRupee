import type { UserRole } from "@/types/auth";

export const dashboardPathByRole: Record<UserRole, string> = {
  retail: "/dashboard/retail",
  business: "/dashboard/business",
  advisor: "/dashboard/advisor",
};

export const roleLabels: Record<UserRole, string> = {
  retail: "Retail User",
  business: "Business / SME",
  advisor: "Financial Advisor",
};

export const roleDescriptions: Record<UserRole, string> = {
  retail: "Personal finance, budgeting, and long-term wealth planning.",
  business: "Cash-flow visibility, invoices, and company finance operations.",
  advisor: "Client portfolio management, reviews, and advisory workflows.",
};

export function isUserRole(value: unknown): value is UserRole {
  return value === "retail" || value === "business" || value === "advisor";
}
