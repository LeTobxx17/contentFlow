
import { createClient } from "@/lib/supabase/client";
import api from "@/lib/axios";

import { AppUser } from "@/types/auth";

const supabase = createClient();

export const loginUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
};

export const registerUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  return data;
};

export const getCurrentUser = async (): Promise<AppUser | null> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  if (!data.session) return null;

  const response = await api.get<AppUser>("/api/auth/me", {
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
    },
  });

  return response.data;
};

export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
};
