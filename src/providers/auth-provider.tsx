import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

import {
  buildBypassProfile,
  DEV_BYPASS_ROLE_KEY,
  isDevAuthBypassEnabled,
  readStoredBypassRole,
} from "@/lib/dev-auth";
import { dashboardPathByRole, isUserRole } from "@/lib/roles";
import { supabase } from "@/lib/supabase";
import type { AppProfile, AuthActionResult, UserRole } from "@/types/auth";

type ProfileSource = "database" | "metadata" | "dev-bypass" | null;

interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

interface SignInInput {
  email: string;
  password: string;
}

interface AuthContextValue {
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: AppProfile | null;
  profileSource: ProfileSource;
  signIn: (input: SignInInput) => Promise<AuthActionResult>;
  signUp: (input: SignUpInput) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  dashboardPath: string | null;
  /** Dev-only: skip login and load a mock profile (no-op in production). */
  enterDevPreview: (role: UserRole) => Promise<void>;
  devBypassActive: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function metadataProfile(user: User): AppProfile | null {
  const metadataRole = user.user_metadata?.role;
  if (!isUserRole(metadataRole)) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? String(user.user_metadata?.email ?? ""),
    fullName: (user.user_metadata?.full_name as string | undefined) ?? null,
    role: metadataRole,
  };
}

async function upsertProfile(profile: AppProfile) {
  const { error } = await supabase.from("profiles").upsert(
    {
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      role: profile.role,
    },
    {
      onConflict: "id",
      ignoreDuplicates: false,
    },
  );

  return error;
}

async function resolveProfile(user: User): Promise<{
  profile: AppProfile | null;
  source: ProfileSource;
}> {
  const fallbackProfile = metadataProfile(user);

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!error && data && isUserRole(data.role)) {
    return {
      profile: {
        id: data.id,
        email: data.email,
        fullName: data.full_name,
        role: data.role,
      },
      source: "database",
    };
  }

  if (fallbackProfile) {
    const upsertError = await upsertProfile(fallbackProfile);
    if (!upsertError) {
      return {
        profile: fallbackProfile,
        source: "database",
      };
    }

    return {
      profile: fallbackProfile,
      source: "metadata",
    };
  }

  return {
    profile: null,
    source: null,
  };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppProfile | null>(null);
  const [profileSource, setProfileSource] = useState<ProfileSource>(null);

  useEffect(() => {
    let isActive = true;

    const syncSession = async (nextSession: Session | null) => {
      if (!isActive) {
        return;
      }

      if (nextSession?.user) {
        if (isDevAuthBypassEnabled()) {
          sessionStorage.removeItem(DEV_BYPASS_ROLE_KEY);
        }
        setLoading(true);
        setSession(nextSession);
        setUser(nextSession.user);

        const resolved = await resolveProfile(nextSession.user);
        if (!isActive) {
          return;
        }

        setProfile(resolved.profile);
        setProfileSource(resolved.source);
        setLoading(false);
        return;
      }

      setSession(null);
      setUser(null);

      const bypassRole = readStoredBypassRole();
      if (bypassRole && isDevAuthBypassEnabled()) {
        setProfile(buildBypassProfile(bypassRole));
        setProfileSource("dev-bypass");
        setLoading(false);
        return;
      }

      setProfile(null);
      setProfileSource(null);
      setLoading(false);
    };

    void supabase.auth.getSession().then(({ data }) => syncSession(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void syncSession(nextSession);
    });

    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, []);

  const enterDevPreview = useCallback(async (role: UserRole) => {
    if (!isDevAuthBypassEnabled()) {
      return;
    }
    sessionStorage.setItem(DEV_BYPASS_ROLE_KEY, role);
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      loading,
      session,
      user,
      profile,
      profileSource,
      dashboardPath: profile ? dashboardPathByRole[profile.role] : null,
      devBypassActive: profileSource === "dev-bypass",
      enterDevPreview,
      signIn: async ({ email, password }) => {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        return {
          error: error?.message ?? null,
        };
      },
      signUp: async ({ email, password, fullName, role }) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              email,
              full_name: fullName,
              role,
            },
          },
        });

        if (error) {
          return {
            error: error.message,
          };
        }

        if (data.user && data.session) {
          const provisionalProfile: AppProfile = {
            id: data.user.id,
            email,
            fullName,
            role,
          };

          await upsertProfile(provisionalProfile);
        }

        return {
          error: null,
          needsEmailConfirmation: !data.session,
        };
      },
      signOut: async () => {
        if (isDevAuthBypassEnabled()) {
          sessionStorage.removeItem(DEV_BYPASS_ROLE_KEY);
        }
        await supabase.auth.signOut();
      },
    }),
    [enterDevPreview, loading, profile, profileSource, session, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
