
import { Session } from "@supabase/supabase-js";

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  role: "Subscriber" | "Admin";
}

export interface AuthContextType {
  user: AppUser | null;
  session: Session | null;
  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<AppUser | null>;

  register: (
    email: string,
    password: string
  ) => Promise<boolean>;

  updateProfile: (
    fullName: string
  ) => Promise<AppUser>;

  logout: () => Promise<void>;
}
