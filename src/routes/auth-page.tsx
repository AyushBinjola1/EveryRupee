import { AuthCard } from "@/components/auth/auth-card";
import { AuthShell } from "@/components/auth/auth-shell";

export function AuthPage() {
  return (
    <AuthShell>
      <AuthCard />
    </AuthShell>
  );
}
