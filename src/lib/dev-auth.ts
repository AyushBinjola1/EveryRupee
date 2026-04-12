import {
  dashboardPathByRole,
  isUserRole,
} from "@/lib/roles";
import type { AppProfile, UserRole } from "@/types/auth";

export const DEV_BYPASS_ROLE_KEY = "everyrupee-dev-bypass-role";

/** Stable UUID for preview mode so Supabase queries fail predictably (RLS) without random IDs. */
export const DEV_BYPASS_USER_ID = "00000000-0000-0000-0000-000000000001";

/**
 * When `true`, you can open dashboards without signing in (dev / explicit opt-in only).
 * Disabled in production builds. Set `VITE_AUTH_BYPASS=false` in `.env` to turn off in dev.
 */
export function isDevAuthBypassEnabled(): boolean {
  if (!import.meta.env.DEV) {
    return false;
  }
  if (import.meta.env.VITE_AUTH_BYPASS === "false") {
    return false;
  }
  return true;
}

export function readStoredBypassRole(): UserRole | null {
  if (!isDevAuthBypassEnabled()) {
    return null;
  }
  const raw = sessionStorage.getItem(DEV_BYPASS_ROLE_KEY);
  return isUserRole(raw) ? raw : null;
}

export function buildBypassProfile(role: UserRole): AppProfile {
  return {
    id: DEV_BYPASS_USER_ID,
    email: "dev.preview@everyrupee.local",
    fullName: "Dev preview user",
    role,
  };
}

export function devBypassDashboardUrl(role: UserRole): string {
  return dashboardPathByRole[role];
}
