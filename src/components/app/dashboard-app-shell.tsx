import { Landmark, LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { FintechPageHeader } from "@/components/app/fintech-page-header";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export interface DashboardNavItem {
  href: string;
  label: string;
}

interface DashboardAppShellProps {
  productBadge: ReactNode;
  title: string;
  description: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
}

export function DashboardAppShell({
  productBadge,
  title,
  description,
  navItems,
  children,
}: DashboardAppShellProps) {
  const { profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-border/50 bg-background/90 px-3 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/75 lg:hidden">
        <Button
          aria-label="Open navigation"
          className="shrink-0"
          onClick={() => setMobileOpen(true)}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Landmark className="h-4 w-4" />
          </div>
          <span className="truncate text-sm font-semibold tracking-tight">
            EveryRupee
          </span>
        </div>
        <ThemeToggle />
      </header>

      <button
        aria-label="Close navigation"
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        type="button"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[min(88vw,18rem)] flex-col border-r border-white/10 bg-slate-950 text-slate-200 shadow-2xl transition-transform duration-300 ease-out lg:w-72 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 lg:h-16">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-white shadow-lg shadow-primary/30">
              <Landmark className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                EveryRupee
              </p>
              <p className="truncate text-xs text-slate-400">
                {profile?.fullName ?? "Workspace"}
              </p>
            </div>
          </div>
          <Button
            className="text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(false)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Jump to
          </p>
          {navItems.map((item) => (
            <a
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
              href={item.href}
              key={item.href}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t border-white/10 p-3">
          <div className="hidden items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 lg:flex">
            <span className="text-xs text-slate-400">Appearance</span>
            <div className="scale-90">
              <ThemeToggle />
            </div>
          </div>
          <Button
            className="w-full gap-2 rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
            onClick={() => {
              setMobileOpen(false);
              void signOut();
            }}
            type="button"
            variant="outline"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <div className="relative mx-auto max-w-[1600px] px-4 py-6 sm:px-6 md:py-10 lg:px-10">
          <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-primary/12 blur-[120px] dark:bg-primary/20" />
          <div className="relative">
            <FintechPageHeader
              badge={productBadge}
              description={description}
              title={title}
            />
            <div className="mt-8 md:mt-10">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
