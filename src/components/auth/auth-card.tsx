import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Navigate } from "react-router-dom";

import { DevAuthBypassPanel } from "@/components/auth/dev-auth-bypass-panel";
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
import { roleDescriptions, roleLabels } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

const defaultSignUpState = {
  fullName: "",
  email: "",
  password: "",
  role: "retail" as UserRole,
};

const defaultSignInState = {
  email: "",
  password: "",
};

export function AuthCard() {
  const { dashboardPath, loading, profile, profileSource, signIn, signUp, user } =
    useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, setSignInState] = useState(defaultSignInState);
  const [signUpState, setSignUpState] = useState(defaultSignUpState);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!loading && dashboardPath && profile) {
    return <Navigate replace to={dashboardPath} />;
  }

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    const result = await signIn(signInState);

    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    setFeedback("Signed in successfully. Redirecting to your dashboard.");
  };

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFeedback(null);

    const result = await signUp(signUpState);

    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    setFeedback(
      result.needsEmailConfirmation
        ? "Account created. Check your inbox to verify your email before signing in."
        : "Account created successfully. Redirecting to your workspace.",
    );
  };

  return (
    <Card className="overflow-hidden shadow-[0_32px_64px_-24px_hsl(222_47%_11%/0.25)] ring-1 ring-border/60 dark:shadow-[0_32px_64px_-24px_hsl(0_0%_0%/0.5)]">
      <div className="h-1 bg-gradient-to-r from-primary via-chart-2 to-chart-4" />
      <CardHeader className="space-y-4">
        <div className="flex rounded-full border border-border/60 bg-muted/50 p-1">
          <button
            className={cn(
              "flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all",
              mode === "signin"
                ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => {
              setMode("signin");
              setError(null);
              setFeedback(null);
            }}
            type="button"
          >
            Login
          </button>
          <button
            className={cn(
              "flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all",
              mode === "signup"
                ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => {
              setMode("signup");
              setError(null);
              setFeedback(null);
            }}
            type="button"
          >
            Register
          </button>
        </div>
        <div className="space-y-2">
          <CardTitle>
            {mode === "signin"
              ? "Enter your secure workspace"
              : "Create your EveryRupee account"}
          </CardTitle>
          <CardDescription>
            {mode === "signin"
              ? "Sign in to continue into the dashboard assigned by your role."
              : "Choose your role now so the app can route you to the correct dashboard."}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {mode === "signin" ? (
          <form className="space-y-5" onSubmit={handleSignIn}>
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input
                autoComplete="email"
                id="signin-email"
                onChange={(event) =>
                  setSignInState((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                placeholder="you@example.com"
                required
                type="email"
                value={signInState.email}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signin-password">Password</Label>
              <div className="relative">
                <Input
                  autoComplete="current-password"
                  id="signin-password"
                  onChange={(event) =>
                    setSignInState((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  placeholder="••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                  value={signInState.password}
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword((current) => !current)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <Button className="w-full" disabled={submitting} size="lg" type="submit">
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Authenticating
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
        ) : (
          <form className="space-y-5" onSubmit={handleSignUp}>
            <div className="space-y-2">
              <Label htmlFor="signup-name">Full name</Label>
              <Input
                autoComplete="name"
                id="signup-name"
                onChange={(event) =>
                  setSignUpState((current) => ({
                    ...current,
                    fullName: event.target.value,
                  }))
                }
                placeholder="Ayush Sharma"
                required
                value={signUpState.fullName}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                autoComplete="email"
                id="signup-email"
                onChange={(event) =>
                  setSignUpState((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                placeholder="you@example.com"
                required
                type="email"
                value={signUpState.email}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <div className="relative">
                <Input
                  autoComplete="new-password"
                  id="signup-password"
                  minLength={8}
                  onChange={(event) =>
                    setSignUpState((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  placeholder="Use at least 8 characters"
                  required
                  type={showPassword ? "text" : "password"}
                  value={signUpState.password}
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword((current) => !current)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-3">
              <Label>Choose a role</Label>
              <div className="grid gap-3">
                {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                  <button
                    className={cn(
                      "rounded-2xl border px-4 py-4 text-left transition-all",
                      signUpState.role === role
                        ? "border-primary/50 bg-gradient-to-br from-primary/12 to-primary/5 shadow-sm ring-1 ring-primary/20"
                        : "border-border/80 bg-background/50 hover:border-primary/35 hover:bg-accent/30",
                    )}
                    key={role}
                    onClick={() =>
                      setSignUpState((current) => ({
                        ...current,
                        role,
                      }))
                    }
                    type="button"
                  >
                    <p className="font-semibold">{roleLabels[role]}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {roleDescriptions[role]}
                    </p>
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" disabled={submitting} size="lg" type="submit">
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating account
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>
        )}

        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        {feedback ? (
          <div className="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm text-foreground">
            {feedback}
          </div>
        ) : null}

        {!loading && user && !profile ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
            Your account is authenticated, but a role profile is not fully available
            yet. Finish the database setup in Phase 2, then sign in again.
            {profileSource === "metadata"
              ? " A metadata fallback is ready for the first routing pass."
              : ""}
          </div>
        ) : null}

        <DevAuthBypassPanel />
      </CardContent>
    </Card>
  );
}
