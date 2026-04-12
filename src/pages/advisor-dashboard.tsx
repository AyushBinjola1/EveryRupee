import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  MailPlus,
  Shield,
  Sparkles,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AIChatbot } from "@/components/ai-chatbot";
import {
  DashboardAppShell,
  type DashboardNavItem,
} from "@/components/app/dashboard-app-shell";
import { StatTile } from "@/components/app/stat-tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCompactCurrency, formatCurrency, formatPercent } from "@/lib/formatters";
import { useAuth } from "@/providers/auth-provider";

interface AdvisorClient {
  id: string;
  name: string;
  annualIncome: number;
  totalDebt: number;
  riskScore: number;
  defaultProbability: number;
}

interface AccessRequest {
  id: string;
  email: string;
  permission: "Read-only";
  status: "Pending" | "Delivered";
}

const mockClients: AdvisorClient[] = [
  {
    id: "client-1",
    name: "Aarav Shah",
    annualIncome: 1800000,
    totalDebt: 760000,
    riskScore: 81,
    defaultProbability: 0.71,
  },
  {
    id: "client-2",
    name: "Naina Mehta",
    annualIncome: 2600000,
    totalDebt: 520000,
    riskScore: 42,
    defaultProbability: 0.29,
  },
  {
    id: "client-3",
    name: "Rohan Kapoor",
    annualIncome: 1500000,
    totalDebt: 640000,
    riskScore: 76,
    defaultProbability: 0.62,
  },
  {
    id: "client-4",
    name: "Ira Banerjee",
    annualIncome: 3200000,
    totalDebt: 240000,
    riskScore: 18,
    defaultProbability: 0.07,
  },
  {
    id: "client-5",
    name: "Kabir Nair",
    annualIncome: 2200000,
    totalDebt: 870000,
    riskScore: 85,
    defaultProbability: 0.75,
  },
];

const initialRequests: AccessRequest[] = [
  {
    id: "request-1",
    email: "client.one@example.com",
    permission: "Read-only",
    status: "Delivered",
  },
  {
    id: "request-2",
    email: "household.family@example.com",
    permission: "Read-only",
    status: "Pending",
  },
];

function riskTone(riskScore: number) {
  if (riskScore >= 70) {
    return "border-rose-500/25 bg-rose-500/10 text-rose-500";
  }

  if (riskScore >= 35) {
    return "border-amber-500/25 bg-amber-500/10 text-amber-500";
  }

  return "border-emerald-500/25 bg-emerald-500/10 text-emerald-500";
}

const ADVISOR_NAV: DashboardNavItem[] = [
  { href: "#overview", label: "Overview" },
  { href: "#access", label: "Client access" },
  { href: "#notes", label: "Advisor notes" },
  { href: "#risk", label: "Risk triage" },
  { href: "#focus", label: "Priority review" },
];

export function AdvisorDashboard() {
  const { profile } = useAuth();
  const [email, setEmail] = useState("");
  const [requests, setRequests] = useState(initialRequests);

  const sortedClients = useMemo(
    () =>
      [...mockClients].sort(
        (left, right) =>
          right.riskScore - left.riskScore ||
          right.defaultProbability - left.defaultProbability,
      ),
    [],
  );

  const highRiskCount = sortedClients.filter((client) => client.riskScore >= 70).length;
  const averageRisk = useMemo(
    () =>
      sortedClients.reduce((sum, client) => sum + client.riskScore, 0) /
      sortedClients.length,
    [sortedClients],
  );

  function handleRequestAccess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      toast.error("Enter a valid client email to request read-only access.");
      return;
    }

    const nextRequest: AccessRequest = {
      id: `request-${Date.now()}`,
      email: normalizedEmail,
      permission: "Read-only",
      status: "Pending",
    };

    setRequests((current) => [nextRequest, ...current]);
    setEmail("");

    toast.success("Read-only access request queued", {
      description: `A handshake request has been prepared for ${normalizedEmail}.`,
    });
  }

  return (
    <>
      <DashboardAppShell
        description={`Read-only handshakes, risk triage, and prioritization for ${profile?.fullName ?? "your practice"}.`}
        navItems={ADVISOR_NAV}
        productBadge={
          <Badge
            className="gap-2 border-primary/25 bg-primary/5 px-4 py-2 text-[13px] font-medium"
            variant="outline"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            Wealth management command center
          </Badge>
        }
        title="Advisor mission control"
      >
        <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
          <aside className="space-y-6">
            <div
              className="grid scroll-mt-28 gap-4 md:grid-cols-3 xl:grid-cols-1"
              id="overview"
            >
              <StatTile
                icon={<Users className="h-5 w-5" />}
                label="Active households"
                value={sortedClients.length}
                variant="emphasis"
              />
              <StatTile
                icon={<TriangleAlert className="h-5 w-5 text-rose-500" />}
                label="High-risk clients"
                value={highRiskCount}
              />
              <StatTile
                icon={<BriefcaseBusiness className="h-5 w-5 text-chart-4" />}
                label="Average risk score"
                value={averageRisk.toFixed(1)}
              />
            </div>

            <Card className="scroll-mt-28 overflow-hidden" id="access">
              <div className="h-1 bg-gradient-to-r from-primary via-chart-1 to-chart-4" />
              <CardHeader>
                <CardTitle>Client Request System</CardTitle>
                <CardDescription>
                  Start a read-only portfolio handshake by email. This release keeps
                  the workflow sandboxed in the UI and ready for a secure approval flow.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form className="space-y-4" onSubmit={handleRequestAccess}>
                  <div className="space-y-2">
                    <Label htmlFor="advisor-client-email">Retail client email</Label>
                    <Input
                      id="advisor-client-email"
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="client@example.com"
                      type="email"
                      value={email}
                    />
                  </div>
                  <Button className="w-full sm:w-auto" size="lg" type="submit">
                    <MailPlus className="h-4 w-4" />
                    Request Read-Only Access
                  </Button>
                </form>

                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <p className="text-sm font-semibold">Access requests</p>
                  </div>
                  <div className="space-y-3">
                    {requests.map((request) => (
                      <div
                        className="rounded-2xl border border-border/70 bg-background/65 px-4 py-3"
                        key={request.id}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{request.email}</p>
                            <p className="text-sm text-muted-foreground">
                              Permission: {request.permission}
                            </p>
                          </div>
                          <Badge
                            variant={
                              request.status === "Delivered"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {request.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="scroll-mt-28" id="notes">
              <CardHeader>
                <CardTitle>Advisor Notes</CardTitle>
                <CardDescription>
                  Guidance for cross-role access and triage prioritization.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <ArrowRight className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Read-only access only</p>
                      <p className="text-sm text-muted-foreground">
                        Advisors initiate access; retail clients remain the data owners.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-border/80 bg-background/45 p-4">
                  <div className="flex items-center gap-3">
                    <Bot className="h-5 w-5 text-sky-500" />
                    <div>
                      <p className="font-semibold">AI stays sandboxed</p>
                      <p className="text-sm text-muted-foreground">
                        Educational assistant only. No advisor-client financial data is exposed.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="space-y-6">
            <Card className="scroll-mt-28" id="risk">
              <CardHeader>
                <CardTitle>Global Risk Triage</CardTitle>
                <CardDescription>
                  Mock client roster sorted by ML risk score so the highest-risk
                  households surface first for outreach and review.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="hidden grid-cols-[1.4fr_1fr_1fr_0.8fr_0.9fr] gap-4 rounded-2xl border border-border/70 bg-background/55 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground md:grid">
                  <span>Name</span>
                  <span>Annual Income</span>
                  <span>Total Debt</span>
                  <span>Risk Score</span>
                  <span>Default Prob.</span>
                </div>

                {sortedClients.map((client) => (
                  <div
                    className="rounded-3xl border border-border/80 bg-background/45 px-4 py-4"
                    key={client.id}
                  >
                    <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_0.8fr_0.9fr] md:items-center">
                      <div>
                        <p className="font-semibold">{client.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Priority household
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground md:hidden">
                          Annual Income
                        </p>
                        <p className="font-semibold">
                          {formatCompactCurrency(client.annualIncome)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground md:hidden">
                          Total Debt
                        </p>
                        <p className="font-semibold">
                          {formatCompactCurrency(client.totalDebt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground md:hidden">
                          Risk Score
                        </p>
                        <Badge
                          className={riskTone(client.riskScore)}
                          variant="outline"
                        >
                          {client.riskScore}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground md:hidden">
                          Default Prob.
                        </p>
                        <p className="font-semibold">
                          {formatPercent(client.defaultProbability)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="scroll-mt-28" id="focus">
              <CardHeader>
                <CardTitle>Highest-Risk Client Snapshot</CardTitle>
                <CardDescription>
                  A focused view of the first triage target from the sorted roster.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-[2rem] border border-rose-500/20 bg-gradient-to-br from-rose-500/10 via-background to-background p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose-500">
                        Immediate Review
                      </p>
                      <h3 className="mt-3 text-3xl">{sortedClients[0].name}</h3>
                      <p className="mt-2 max-w-2xl text-muted-foreground">
                        Annual income of {formatCurrency(sortedClients[0].annualIncome)}
                        {" "}against debt of {formatCurrency(sortedClients[0].totalDebt)}
                        {" "}places this household at the top of today&apos;s outreach queue.
                      </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-3xl border border-border/70 bg-background/70 p-4">
                        <p className="text-sm text-muted-foreground">Risk score</p>
                        <p className="mt-2 text-2xl font-semibold">
                          {sortedClients[0].riskScore}
                        </p>
                      </div>
                      <div className="rounded-3xl border border-border/70 bg-background/70 p-4">
                        <p className="text-sm text-muted-foreground">
                          Default probability
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                          {formatPercent(sortedClients[0].defaultProbability)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </DashboardAppShell>

      <AIChatbot />
    </>
  );
}
