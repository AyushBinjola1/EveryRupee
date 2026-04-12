import { createBrowserRouter } from "react-router-dom";

import { AuthPage } from "@/routes/auth-page";
import { AdvisorDashboardPage } from "@/routes/dashboard/advisor-dashboard";
import { BusinessDashboardPage } from "@/routes/dashboard/business-dashboard";
import { RetailDashboardPage } from "@/routes/dashboard/retail-dashboard";
import { DevBypassEntry } from "@/routes/dev-bypass-entry";
import { LandingPage } from "@/routes/landing-page";
import { NotFoundPage } from "@/routes/not-found";
import { RoleRoute } from "@/routes/role-route";
import { RootRedirect } from "@/routes/root-redirect";

const devRoutes =
  import.meta.env.DEV
    ? [
        {
          path: "/dev/:role",
          element: <DevBypassEntry />,
        },
      ]
    : [];

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/home",
    element: <RootRedirect />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
  },
  ...devRoutes,
  {
    path: "/dashboard/retail",
    element: (
      <RoleRoute allowedRole="retail">
        <RetailDashboardPage />
      </RoleRoute>
    ),
  },
  {
    path: "/dashboard/business",
    element: (
      <RoleRoute allowedRole="business">
        <BusinessDashboardPage />
      </RoleRoute>
    ),
  },
  {
    path: "/dashboard/advisor",
    element: (
      <RoleRoute allowedRole="advisor">
        <AdvisorDashboardPage />
      </RoleRoute>
    ),
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
