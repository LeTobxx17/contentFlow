
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

import { Session } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
} from "@/services/authService";

import { AppUser, AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

        if (data.session) {
          const appUser = await getCurrentUser();

          if (mounted) {
            setUser(appUser);
          }
        }
      } catch (error) {
        console.error("Authentication initialization failed:", error);

        if (mounted) {
          setUser(null);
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

      if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const login = async (email: string, password: string) => {
    const data = await loginUser(email, password);

    setSession(data.session);

    const appUser = await getCurrentUser();

    setUser(appUser);

    return appUser;
  };

  const register = async (email: string, password: string) => {
    const data = await registerUser(email, password);

    if (!data.session) {
      return true;
    }

    setSession(data.session);

    const appUser = await getCurrentUser();

    setUser(appUser);

    return false;
  };

  const logout = async () => {
    await logoutUser();

    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}