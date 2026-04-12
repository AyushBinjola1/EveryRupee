import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FintechPageHeaderProps {
  badge: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function FintechPageHeader({
  badge,
  title,
  description,
  actions,
  className,
}: FintechPageHeaderProps) {
  return (
    <header
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-br from-card via-card/98 to-card/90 p-8 shadow-[0_24px_64px_-16px_hsl(222_47%_11%/0.2)] dark:shadow-[0_24px_64px_-16px_hsl(0_0%_0%/0.55)] md:p-10",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-chart-3 to-chart-4"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-32 h-64 w-64 rounded-full bg-primary/20 blur-3xl transition-opacity group-hover:opacity-100 md:h-80 md:w-80"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-chart-3/15 blur-3xl"
      />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0 space-y-6">
          {badge}
          <div className="space-y-4">
            <h1 className="max-w-4xl text-balance text-3xl font-bold leading-[1.08] tracking-tight text-foreground md:text-4xl lg:text-[2.65rem] lg:leading-[1.06]">
              {title}
            </h1>
            <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              {description}
            </p>
          </div>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
