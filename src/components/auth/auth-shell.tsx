import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Landmark,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { ThemeToggle } from "@/components/app/theme-toggle";
import { Badge } from "@/components/ui/badge";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background lg:grid lg:min-h-screen lg:grid-cols-2">
      {/* Left: premium visual panel (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 text-slate-100 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_85%_at_20%_-10%,hsl(172_66%_46%/0.35),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_100%_100%,hsl(262_83%_58%/0.18),transparent_50%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2748%27 height=%2748%27 viewBox=%270 0 48 48%27%3E%3Cpath fill=%27none%27 stroke=%27%23fff%27 stroke-opacity=%270.06%27 d=%27M0 .5h48M0 24h48M24 0v48%27/%3E%3C/svg%3E')] opacity-80" />

        <div className="relative z-[1] flex flex-col gap-10 p-12 xl:p-16">
          <header className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-500 text-white shadow-lg shadow-primary/40">
              <Landmark className="h-6 w-6" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-primary">
                EveryRupee
              </p>
              <p className="text-sm text-slate-400">Money workspace</p>
            </div>
          </header>

          <div className="space-y-6">
            <Badge className="w-fit gap-2 border-white/20 bg-white/5 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              Secure · Deterministic · India-first
            </Badge>
            <h1 className="max-w-lg text-balance text-4xl font-bold leading-[1.1] tracking-tight xl:text-5xl">
              Move money with clarity—not noise.
            </h1>
            <p className="max-w-md text-lg leading-relaxed text-slate-400">
              Role-aware workspaces for retail, SMEs, and advisors. One place for
              statements, treasury, and risk signals—without the spreadsheet chaos.
            </p>
          </div>

          {/* Mock product card */}
          <div className="relative mt-4 max-w-md">
            <div className="absolute -left-4 -top-4 h-24 w-24 rounded-full bg-primary/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Total balance
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-white">
                    ₹12,48,920
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                  <TrendingUp className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-6 flex h-16 items-end justify-between gap-1.5">
                {[42, 68, 51, 82, 58, 95, 73, 88].map((h, i) => (
                  <div
                    className="flex-1 rounded-t-md bg-gradient-to-t from-primary/40 to-primary/90 opacity-90"
                    key={i}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                <span className="flex items-center gap-2 text-slate-400">
                  <Lock className="h-4 w-4" />
                  Encrypted session
                </span>
                <span className="flex items-center gap-1 font-medium text-primary">
                  View insights
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm font-semibold text-white">Trust layer</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                Supabase auth, sessions, and controlled access.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
            <ShieldCheck className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm font-semibold text-white">Transparent math</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                Calculators and flows stay auditable and reproducible.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: form + mobile hero */}
      <div className="relative flex min-h-screen flex-col">
        <div className="pointer-events-none absolute inset-0 bg-fintech-mesh opacity-60 lg:hidden" />
        <div className="relative flex flex-1 flex-col px-4 py-6 sm:px-6 md:py-10 lg:px-12 lg:py-12">
          <div className="mb-8 flex items-center justify-between lg:mb-0 lg:justify-end">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-white shadow-md">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-primary">
                  EveryRupee
                </p>
                <p className="text-xs text-muted-foreground">Sign in</p>
              </div>
            </div>
            <ThemeToggle />
          </div>

          <div className="flex flex-1 flex-col justify-center lg:py-8">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8 space-y-2 lg:hidden">
                <h1 className="text-3xl font-bold leading-tight tracking-tight">
                  Welcome back
                </h1>
                <p className="text-muted-foreground">
                  Access your role dashboard in one secure workspace.
                </p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
