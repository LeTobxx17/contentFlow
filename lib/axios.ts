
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
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

// HANDLE BACKEND ERRORS

api.interceptors.response.use(
  (response) => response,

  (error) => {
    // Do not automatically sign out users here.
    // A 401 or 403 should be handled by the relevant page
    // or authentication flow.

    return Promise.reject(error);
  }
);

export default api;
