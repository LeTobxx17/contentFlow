
"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole: "Subscriber" | "Admin";
}

export default function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (loading) return;

    setAuthorized(false);

    // USER IS NOT AUTHENTICATED OR HAS NO BACKEND PROFILE

    if (!user) {
      router.replace("/login");
      return;
    }

    // USER HAS THE WRONG ROLE

    if (user.role !== allowedRole) {
      if (user.role === "Admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/dashboard");
      }

      return;
    }

    // USER IS AUTHENTICATED AND HAS THE REQUIRED ROLE

    setAuthorized(true);
  }, [user, loading, allowedRole, router]);

  if (loading || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <div className="text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-gray-300 border-t-black" />

          <p className="mt-4 text-sm text-gray-500">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
