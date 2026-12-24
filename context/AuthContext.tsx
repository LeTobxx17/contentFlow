
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

import {
  Session,
  User,
} from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

import {
  loginUser,
  registerUser,
  logoutUser,
} from "@/services/authService";

import { AppUser, AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Temporary frontend profile using Supabase data.
// The backend can supply the actual role and profile later.
const createAppUser = (supabaseUser: User): AppUser => {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email ?? "",
    fullName:
      supabaseUser.user_metadata?.full_name ||
      supabaseUser.user_metadata?.name ||
      supabaseUser.email?.split("@")[0] ||
      "User",
    role: "Subscriber",
  };
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (!mounted) return;

        setSession(data.session);

        if (data.session?.user) {
          setUser(createAppUser(data.session.user));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Authentication initialization failed:", error);

        if (mounted) {
          setUser(null);
          setSession(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      setSession(newSession);

      if (newSession?.user) {
        setUser(createAppUser(newSession.user));
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const login: AuthContextType["login"] = async (
    email,
    password
  ) => {
    const data = await loginUser(email, password);

    if (!data.user || !data.session) {
      return null;
    }

    const appUser = createAppUser(data.user);

    setSession(data.session);
    setUser(appUser);

    return appUser;
  };

  const register: AuthContextType["register"] = async (
    email,
    password
  ) => {
    const data = await registerUser(email, password);

    if (!data.session || !data.user) {
      return true;
    }

    const appUser = createAppUser(data.user);

    setSession(data.session);
    setUser(appUser);

    return false;
  };

  const logout: AuthContextType["logout"] = async () => {
    await logoutUser();

    setUser(null);
    setSession(null);
  };

  const contextValue: AuthContextType = {
    user,
    session,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
