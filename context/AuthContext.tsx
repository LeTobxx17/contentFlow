
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from "react";

import { Session } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  updateUserProfile,
  logoutUser,
} from "@/services/authService";

import { AppUser, AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = useMemo(() => createClient(), []);

  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);

  // LOAD USER PROFILE

  const loadUserProfile = async (): Promise<AppUser | null> => {
    const requestId = ++requestIdRef.current;

    try {
      const appUser = await getCurrentUser();

      if (
        mountedRef.current &&
        requestId === requestIdRef.current
      ) {
        setUser(appUser);
      }

      return appUser;
    } catch (error) {
      if (
        mountedRef.current &&
        requestId === requestIdRef.current
      ) {
        setUser(null);
      }

      throw error;
    }
  };

  // INITIALIZE AUTHENTICATION

  useEffect(() => {
    mountedRef.current = true;

    let initialized = false;

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (!mountedRef.current) return;

        setSession(data.session);

        if (data.session) {
          await loadUserProfile();
        } else {
          setUser(null);
        }
      } catch (error) {
        if (mountedRef.current) {
          setUser(null);
        }
      } finally {
        initialized = true;

        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    // LISTEN TO SUPABASE AUTH CHANGES

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mountedRef.current) return;

      setSession(newSession);

      if (event === "SIGNED_OUT" || !newSession) {
        requestIdRef.current++;
        setUser(null);
        return;
      }

      if (event === "SIGNED_IN" && initialized) {
        // Run after the Supabase callback has completed.
        queueMicrotask(() => {
          if (mountedRef.current) {
            void loadUserProfile().catch(() => {
              // Profile errors are handled by loadUserProfile.
            });
          }
        });
      }
    });

    void initializeAuth();

    return () => {
      mountedRef.current = false;
      requestIdRef.current++;

      subscription.unsubscribe();
    };
  }, [supabase]);

  // LOGIN

  const login: AuthContextType["login"] = async (
    email,
    password
  ) => {
    const data = await loginUser(email, password);

    if (!data.user || !data.session) {
      return null;
    }

    setSession(data.session);

    const appUser = await loadUserProfile();

    if (!appUser) {
      throw new Error("Unable to retrieve your user profile.");
    }

    return appUser;
  };

  // REGISTER

  const register: AuthContextType["register"] = async (
    email,
    password
  ) => {
    const data = await registerUser(email, password);

    if (!data.session || !data.user) {
      // Email confirmation is required.
      return true;
    }

    setSession(data.session);

    const appUser = await loadUserProfile();

    if (!appUser) {
      throw new Error("Unable to create your user profile.");
    }

    return false;
  };

  // UPDATE PROFILE

  const updateProfile: AuthContextType["updateProfile"] = async (
    fullName
  ) => {
    const updatedUser = await updateUserProfile(fullName);

    setUser(updatedUser);

    return updatedUser;
  };

  // LOGOUT

  const logout: AuthContextType["logout"] = async () => {
    try {
      await logoutUser();
    } finally {
      requestIdRef.current++;
      setUser(null);
      setSession(null);
    }
  };

  const contextValue: AuthContextType = {
    user,
    session,
    loading,
    login,
    register,
    updateProfile,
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
