import { Navigate } from "react-router-dom";

import { LoadingScreen } from "@/components/app/loading-screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/providers/auth-provider";

export function ProtectedLayout() {
  const { loading, profile, signOut, user } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate replace to="/auth" />;
  }

  if (!profile) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
        <div className="pointer-events-none absolute inset-0 bg-fintech-mesh opacity-60" />
        <Card className="relative w-full max-w-xl overflow-hidden shadow-fintech-sm ring-1 ring-border/40">
          <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
          <CardHeader>
            <CardTitle className="text-xl font-semibold tracking-tight">
              Profile setup pending
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-muted-foreground">
              Your Supabase auth session is active, but the profile record needed
              for role-based routing is not available yet. Phase 2 will add the
              schema and policies that complete this flow.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => void signOut()} variant="outline">
                Sign out
              </Button>
              <Button asChild>
                <a href="/auth">Back to login</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <Navigate replace to="/" />;
}
