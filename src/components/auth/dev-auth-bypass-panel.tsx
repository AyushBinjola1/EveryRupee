import { FlaskConical } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { isDevAuthBypassEnabled } from "@/lib/dev-auth";
import { roleLabels } from "@/lib/roles";
import type { UserRole } from "@/types/auth";

const roles: UserRole[] = ["retail", "business", "advisor"];

export function DevAuthBypassPanel() {
  if (!isDevAuthBypassEnabled()) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-dashed border-amber-500/45 bg-amber-500/[0.07] p-4">
      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
        <FlaskConical className="h-4 w-4 shrink-0" />
        <p className="text-xs font-semibold uppercase tracking-[0.2em]">
          Dev — skip login
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {roles.map((role) => (
          <Button asChild key={role} size="sm" variant="outline">
            <Link replace to={`/dev/${role}`}>
              {roleLabels[role]}
            </Link>
          </Button>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Uses a mock profile. Data from Supabase may be empty or error until you sign in with a real
        account.
      </p>
    </div>
  );
}
