import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  variant?: "default" | "emphasis";
  className?: string;
}

export function StatTile({
  label,
  value,
  icon,
  variant = "default",
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5 md:rounded-3xl md:p-7",
        variant === "emphasis"
          ? "border-primary/35 bg-gradient-to-br from-primary/[0.14] via-card to-card ring-1 ring-primary/20"
          : "border-border/70 bg-card/90 backdrop-blur-sm hover:border-primary/25",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 opacity-0 transition-opacity group-hover:opacity-100"
      />
      <div className="relative flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {label}
          </p>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner transition-transform group-hover:scale-105 md:h-11 md:w-11">
            {icon}
          </span>
        </div>
        <p className="font-mono text-2xl font-bold leading-none tracking-tight text-foreground md:text-3xl">
          {value}
        </p>
      </div>
    </div>
  );
}
