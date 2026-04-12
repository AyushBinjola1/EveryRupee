import { Home, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-fintech-mesh opacity-80" />
      <div className="absolute left-1/2 top-1/4 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/15 blur-[100px]" />

      <Card className="relative w-full max-w-lg overflow-hidden border-border/60 shadow-fintech-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
        <CardHeader className="space-y-4 pb-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <SearchX className="h-8 w-8" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Error 404
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              This page is not in your workspace
            </h1>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pb-8 text-center">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            The route you requested does not exist in the current EveryRupee
            deployment. Check the URL or return to the home route.
          </p>
          <Button asChild className="gap-2" size="lg">
            <Link to="/">
              <Home className="h-4 w-4" />
              Return home
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
