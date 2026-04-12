import { Navigate } from "react-router-dom";

import { LoadingScreen } from "@/components/app/loading-screen";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

export function RoleRoute({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const { dashboardPath, loading, profile } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!profile) {
    return <Navigate replace to="/auth" />;
  }

  if (profile.role !== allowedRole) {
    return <Navigate replace to={dashboardPath ?? "/auth"} />;
  }

  return <>{children}</>;
}
