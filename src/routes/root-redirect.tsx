import { Navigate } from "react-router-dom";

import { LoadingScreen } from "@/components/app/loading-screen";
import { useAuth } from "@/providers/auth-provider";

export function RootRedirect() {
  const { dashboardPath, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return <Navigate replace to={dashboardPath ?? "/auth"} />;
}
