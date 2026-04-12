import type { UserRole } from "@/types/database.types";

export type { UserRole };

export interface AppProfile {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
}

export interface AuthActionResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}
