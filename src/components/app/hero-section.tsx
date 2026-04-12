import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Landmark,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { ThemeToggle } from "@/components/app/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/* ──────────────────────────────────────────────────────────────────
 *  HERO SECTION – full landing page built around the product video
 * ────────────────────────────────────────────────────────────────── */
export function HeroSection() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  /* parallax listener */
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* video controls */
  const togglePlay = () => {
    if (!videoRef.current) return;
    playing ? videoRef.current.pause() : videoRef.current.play();
    setPlaying((p) => !p);
  };
  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted((m) => !m);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white selection:bg-primary/30">
      {/* ── ambient radials identical to auth‑shell ── */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_85%_at_20%_-10%,hsl(172_66%_46%/0.35),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_100%_100%,hsl(262_83%_58%/0.18),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2748%27 height=%2748%27 viewBox=%270 0 48 48%27%3E%3Cpath fill=%27none%27 stroke=%27%23fff%27 stroke-opacity=%270.06%27 d=%27M0 .5h48M0 24h48M24 0v48%27/%3E%3C/svg%3E')] opacity-80" />

      {/* ────────── STICKY NAV ────────── */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-slate-950/60 backdrop-blur-2xl supports-[backdrop-filter]:bg-slate-950/50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-500 text-white shadow-lg shadow-primary/30">
              <Landmark className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-primary">
                EveryRupee
              </p>
              <p className="hidden text-xs text-slate-400 sm:block">
                Money workspace
              </p>
            </div>
          </div>

          {/* centre links */}
          <div className="hidden items-center gap-8 md:flex">
            <a
              className="text-sm text-slate-400 transition-colors hover:text-white"
              href="#features"
            >
              Features
            </a>
            <a
              className="text-sm text-slate-400 transition-colors hover:text-white"
              href="#trust"
            >
              Trust
            </a>
          </div>

          {/* right */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              className="gap-2 rounded-full bg-gradient-to-r from-primary to-emerald-500 px-5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/35"
              onClick={() => navigate("/auth")}
              size="sm"
              type="button"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* ────────── HERO ────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:px-8 lg:pt-40">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          {/* ── left copy ── */}
          <div
            className="space-y-8"
            style={{
              transform: `translateY(${scrollY * 0.06}px)`,
              opacity: Math.max(0, 1 - scrollY / 700),
              transition: "opacity .15s ease-out",
            }}
          >
            <Badge className="w-fit gap-2 border-white/20 bg-white/5 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-700">
              <Sparkles className="h-4 w-4 text-primary" />
              Secure · Deterministic · India-first
            </Badge>

            <h1 className="max-w-xl text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl xl:text-[3.5rem] animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both delay-150">
              Move money with{" "}
              <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-[length:200%_100%] bg-clip-text text-transparent animate-[shimmer_3s_ease-in-out_infinite]">
                clarity
              </span>
              —not noise.
            </h1>

            <p className="max-w-md text-lg leading-relaxed text-slate-400 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both delay-300">
              Role-aware workspaces for retail, SMEs, and advisors. One place for
              statements, treasury, and risk signals—without the spreadsheet
              chaos.
            </p>

            {/* cta pair */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both delay-500">
              <Button
                className="group gap-2.5 rounded-full bg-gradient-to-r from-primary to-emerald-500 px-8 py-6 text-base font-semibold text-white shadow-2xl shadow-primary/25 transition-all hover:shadow-primary/35 hover:-translate-y-0.5"
                onClick={() => navigate("/auth")}
                size="lg"
                type="button"
              >
                Start for free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>

              <button
                className="flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium text-slate-300 transition-colors hover:text-white"
                onClick={() =>
                  document
                    .getElementById("video-frame")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                type="button"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur-sm">
                  <Play className="h-4 w-4 fill-current" />
                </span>
                Watch demo
              </button>
            </div>

            {/* stats */}
            <div className="flex gap-8 border-t border-white/10 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both delay-700">
              {[
                { value: "10K+", label: "Active users" },
                { value: "₹50Cr+", label: "Managed monthly" },
                { value: "99.9%", label: "Uptime" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-mono text-2xl font-bold text-white">
                    {s.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── right : VIDEO SHOWCASE ── */}
          <div
            id="video-frame"
            className="relative scroll-mt-28 animate-in fade-in slide-in-from-right-8 duration-1000 fill-mode-both delay-300"
          >
            {/* glow ring */}
            <div className="pointer-events-none absolute -inset-6 rounded-[2.25rem] bg-gradient-to-br from-primary/20 via-transparent to-purple-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/25 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-purple-500/20 blur-[100px]" />

            {/* browser‑chrome wrapper */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/50 shadow-[0_44px_110px_-24px_rgba(0,0,0,0.55)] backdrop-blur-sm ring-1 ring-white/[0.05]">
              {/* title bar */}
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-slate-900/80 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                </div>
                <div className="mx-4 flex-1 rounded-lg bg-white/[0.06] px-4 py-1.5 text-center text-xs text-slate-500">
                  everyrupee.in
                </div>
                <div className="flex gap-1.5">
                  <button
                    aria-label={playing ? "Pause" : "Play"}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/10 hover:text-white"
                    onClick={togglePlay}
                    type="button"
                  >
                    {playing ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/10 hover:text-white"
                    onClick={toggleMute}
                    type="button"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* video */}
              <div className="relative aspect-video bg-slate-950">
                <video
                  autoPlay
                  className="h-full w-full object-cover"
                  loop
                  muted
                  playsInline
                  ref={videoRef}
                  src="/hero-video.mp4"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
              </div>
            </div>

            {/* floating cards */}
            <div className="absolute -left-5 bottom-16 z-20 hidden animate-in fade-in slide-in-from-left-6 duration-700 fill-mode-both delay-[800ms] lg:block">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 shadow-2xl backdrop-blur-xl ring-1 ring-white/[0.04]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Portfolio</p>
                  <p className="font-mono text-sm font-bold text-white">
                    +18.4%
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-5 top-20 z-20 hidden animate-in fade-in slide-in-from-right-6 duration-700 fill-mode-both delay-[1100ms] lg:block">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 shadow-2xl backdrop-blur-xl ring-1 ring-white/[0.04]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Security</p>
                  <p className="text-sm font-semibold text-white">
                    Bank-grade
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────── FEATURES GRID ────────── */}
      <section
        className="relative z-10 border-t border-white/[0.06]"
        id="features"
      >
        <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge className="mx-auto mb-6 gap-2 border-white/15 bg-white/[0.06] px-4 py-2 text-[13px] font-medium text-white/90 backdrop-blur-sm">
              <Zap className="h-4 w-4 text-primary" />
              Built for every role
            </Badge>
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              One platform,{" "}
              <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                three dashboards
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-400">
              Role-aware workspaces tailored for the way you manage finances.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  icon: BarChart3,
                  title: "Retail Dashboard",
                  body: "Personal finance tracking with EMI calculators, SIP planners, and comprehensive spending analysis. Your money, your rules.",
                  accent: "primary",
                },
                {
                  icon: TrendingUp,
                  title: "Business Dashboard",
                  body: "Treasury management, cash flow forecasting, and vendor payment tracking designed for growing SMEs and startups.",
                  accent: "emerald",
                },
                {
                  icon: Users,
                  title: "Advisor Dashboard",
                  body: "Multi-client portfolio oversight, risk profiling, and compliance tools for CAs, MFDs, and investment advisors.",
                  accent: "purple",
                },
              ] as const
            ).map((f) => {
              const IconComp = f.icon;
              const ring =
                f.accent === "primary"
                  ? "ring-primary/20 group-hover:shadow-primary/10"
                  : f.accent === "emerald"
                    ? "ring-emerald-500/20 group-hover:shadow-emerald-500/10"
                    : "ring-purple-500/20 group-hover:shadow-purple-500/10";
              const bg =
                f.accent === "primary"
                  ? "bg-primary/10 text-primary group-hover:bg-primary/15"
                  : f.accent === "emerald"
                    ? "bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/15"
                    : "bg-purple-500/10 text-purple-400 group-hover:bg-purple-500/15";
              const glow =
                f.accent === "primary"
                  ? "bg-primary/10 group-hover:bg-primary/20"
                  : f.accent === "emerald"
                    ? "bg-emerald-500/10 group-hover:bg-emerald-500/20"
                    : "bg-purple-500/10 group-hover:bg-purple-500/20";
              const border =
                f.accent === "primary"
                  ? "hover:border-primary/30"
                  : f.accent === "emerald"
                    ? "hover:border-emerald-500/30"
                    : "hover:border-purple-500/30";

              return (
                <div
                  className={`group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] p-8 transition-all duration-500 hover:bg-white/[0.06] ${border}`}
                  key={f.title}
                >
                  <div
                    className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl transition-all duration-500 ${glow}`}
                  />
                  <div className="relative">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-all group-hover:shadow-lg ${bg} ${ring}`}
                    >
                      <IconComp className="h-6 w-6" />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold text-white">
                      {f.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {f.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────── TRUST / ABOUT ────────── */}
      <section
        className="relative z-10 border-t border-white/[0.06]"
        id="trust"
      >
        <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            {/* copy */}
            <div className="space-y-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built with{" "}
                <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                  transparency
                </span>{" "}
                at the core
              </h2>
              <p className="text-lg leading-relaxed text-slate-400">
                Every calculation is auditable, every flow is reproducible. We
                combine Supabase auth, real-time data, and deterministic math to
                give you a finance copilot you can trust.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Trust layer
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    Supabase auth, sessions, and controlled access.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <Sparkles className="h-5 w-5 text-purple-400" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Transparent math
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    Calculators and flows stay auditable and reproducible.
                  </p>
                </div>
              </div>
            </div>

            {/* mini product card (mirrors auth‑shell mock) */}
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/10 to-purple-500/10 blur-2xl" />
              <div className="pointer-events-none absolute -left-4 -top-4 h-24 w-24 rounded-full bg-primary/30 blur-3xl" />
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
                <div className="mt-6 flex h-20 items-end justify-between gap-1.5">
                  {[42, 68, 51, 82, 58, 95, 73, 88, 65, 90, 78, 85].map(
                    (h, i) => (
                      <div
                        className="flex-1 rounded-t-md bg-gradient-to-t from-primary/40 to-primary/90 opacity-90 transition-all duration-300 hover:opacity-100"
                        key={i}
                        style={{ height: `${h}%` }}
                      />
                    ),
                  )}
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
          </div>
        </div>
      </section>

      {/* ────────── CTA BANNER ────────── */}
      <section className="relative z-10 border-t border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,hsl(172_66%_46%/0.12),transparent)]" />
        <div className="relative mx-auto max-w-4xl px-4 py-28 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to take control of{" "}
            <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
              every rupee
            </span>
            ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-400">
            Join thousands of users who trust EveryRupee to manage their
            finances with clarity and confidence.
          </p>
          <div className="mt-10">
            <Button
              className="group gap-2.5 rounded-full bg-gradient-to-r from-primary to-emerald-500 px-10 py-6 text-base font-semibold text-white shadow-2xl shadow-primary/25 transition-all hover:shadow-primary/35 hover:-translate-y-0.5"
              onClick={() => navigate("/auth")}
              size="lg"
              type="button"
            >
              Get Started — it's free
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>
      </section>

      {/* ────────── FOOTER ────────── */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Landmark className="h-4 w-4" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold text-slate-400">
              EveryRupee
            </span>
          </div>
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} EveryRupee. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
