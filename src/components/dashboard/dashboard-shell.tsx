import { ArrowRight, LogOut, ShieldCheck, Wallet } from "lucide-react";
import { useState } from "react";

import { FintechPageHeader } from "@/components/app/fintech-page-header";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { roleLabels } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

const dashboardContent: Record<
  UserRole,
  {
    headline: string;
    description: string;
    focusAreas: string[];
  }
> = {
  retail: {
    headline: "Retail finance command center",
    description:
      "Track spending, upload statements, and translate financial goals into a clean operating dashboard.",
    focusAreas: ["Expense map", "Credit health", "Personal calculators"],
  },
  business: {
    headline: "Business treasury workspace",
    description:
      "Monitor liquidity, receivables, and upcoming finance operations in a structure built for SMEs.",
    focusAreas: ["Cash flow", "Invoice intelligence", "Risk checkpoints"],
  },
  advisor: {
    headline: "Advisor orchestration hub",
    description:
      "Organize clients, portfolio reviews, and proactive advisory workflows from one controlled workspace.",
    focusAreas: ["Client book", "Portfolio snapshots", "Meeting readiness"],
  },
};

export function DashboardShell({ role }: { role: UserRole }) {
  const { profile, signOut } = useAuth();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const content = dashboardContent[role];

  return (
    <div className="min-h-screen">
      <div className="container py-8">
        <FintechPageHeader
          actions={
            <>
              <ThemeToggle />
              <Dialog onOpenChange={setSignOutOpen} open={signOutOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Leave your workspace?</DialogTitle>
                    <DialogDescription>
                      You will be signed out from EveryRupee and returned to the
                      authentication screen.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      onClick={() => setSignOutOpen(false)}
                      type="button"
                      variant="outline"
                    >
                      Stay here
                    </Button>
                    <Button
                      onClick={() => {
                        void signOut();
                        setSignOutOpen(false);
                      }}
                      type="button"
                    >
                      Sign out
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          }
          badge={
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/85 text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-white/10">
                <Wallet className="h-7 w-7" strokeWidth={2} />
              </div>
              <Badge
                className="mt-1 border-primary/25 bg-primary/5 font-medium"
                variant="outline"
              >
                {roleLabels[role]}
              </Badge>
            </div>
          }
          description={content.description}
          title={content.headline}
        />

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Card>
            <CardHeader>
              <CardTitle>
                Welcome back{profile?.fullName ? `, ${profile.fullName}` : ""}.
              </CardTitle>
              <CardDescription>
                Phase 1 routes you into the right dashboard shell. Role-specific
                data widgets arrive next.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-3">
              {content.focusAreas.map((item) => (
                <div
                  className="rounded-3xl border border-border/80 bg-background/45 p-5"
                  key={item}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                    Focus Area
                  </p>
                  <p className="mt-4 text-lg font-semibold">{item}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Placeholder card ready for real widgets in the upcoming
                    implementation phases.
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workspace readiness</CardTitle>
              <CardDescription>
                The foundations needed for role-aware auth and navigation are now
                in place.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-3xl border border-primary/20 bg-primary/10 p-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <p className="font-semibold">Supabase session lifecycle wired</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  The frontend now restores sessions and looks up the authenticated
                  user&apos;s role to choose a dashboard destination.
                </p>
              </div>
              <div className="rounded-3xl border border-border/80 bg-background/45 p-5">
                <p className="font-semibold">Next implementation steps</p>
                <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between gap-3">
                    <span>Supabase schema + RLS policies</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>FastAPI service initialization</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Retail dashboard data widgets</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
