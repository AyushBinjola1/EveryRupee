import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { LoadingScreen } from "@/components/app/loading-screen";
import { devBypassDashboardUrl, isDevAuthBypassEnabled } from "@/lib/dev-auth";
import { isUserRole } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";

/**
 * Dev-only route: `/dev/retail`, `/dev/business`, `/dev/advisor` — enables preview mode and redirects.
 */
export function DevBypassEntry() {
  const { role } = useParams();
  const navigate = useNavigate();
  const { enterDevPreview } = useAuth();

  useEffect(() => {
    if (!isDevAuthBypassEnabled()) {
      navigate("/auth", { replace: true });
      return;
    }
    if (!role || !isUserRole(role)) {
      navigate("/auth", { replace: true });
      return;
    }

    void (async () => {
      await enterDevPreview(role);
      navigate(devBypassDashboardUrl(role), { replace: true });
    })();
  }, [enterDevPreview, navigate, role]);

  return <LoadingScreen />;
}
