
import axios from "axios";
import { createClient } from "@/lib/supabase/client";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ATTACH SUPABASE ACCESS TOKEN

api.interceptors.request.use(async (config) => {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  const accessToken = data.session?.access_token;

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// HANDLE BACKEND AUTHENTICATION FAILURES

let isSigningOut = false;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status = error.response?.status;

    if (
      (status === 401 || status === 403) &&
      !isSigningOut
    ) {
      isSigningOut = true;

      try {
        const supabase = createClient();

        await supabase.auth.signOut();
      } finally {
        isSigningOut = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
