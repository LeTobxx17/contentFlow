
import { createClient } from "@/lib/supabase/client";
import api from "@/lib/axios";

import { AppUser } from "@/types/auth";

const supabase = createClient();

// LOGIN

export const loginUser = async (
  email: string,
  password: string
) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
};

// REGISTER

export const registerUser = async (
  email: string,
  password: string
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  return data;
};

// GET CURRENT USER PROFILE

export const getCurrentUser = async (): Promise<AppUser | null> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  if (!data.session) return null;

  const response = await api.get<AppUser>("/api/auth/me");

  return response.data;
};

// UPDATE USER PROFILE

export const updateUserProfile = async (
  fullName: string
): Promise<AppUser> => {
  const response = await api.put<AppUser>("/api/auth/me", {
    fullName,
  });

  return response.data;
};

// LOGOUT

export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
};
