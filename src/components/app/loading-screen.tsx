export function LoadingScreen() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0 bg-fintech-mesh opacity-70" />
      <div className="glass-panel relative flex w-full max-w-md items-center gap-5 rounded-2xl p-7 shadow-fintech-sm ring-1 ring-border/40">
        <div className="relative h-14 w-14 shrink-0">
          <div className="absolute inset-0 animate-pulse rounded-2xl bg-primary/25" />
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/40 to-primary/5 ring-1 ring-primary/20" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.28em] text-primary">
            EveryRupee
          </p>
          <p className="text-sm text-muted-foreground">
            Securing your workspace and loading your role-aware dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
