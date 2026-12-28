
"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import UserSidebar from "@/components/layout/UserSidebar";
import Topbar from "@/components/layout/Topbar";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // CLOSE MOBILE SIDEBAR AFTER NAVIGATION

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <ProtectedRoute allowedRole="Subscriber">
      <div className="flex min-h-screen bg-[#fafafa]">
        <UserSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            title="Workspace"
            onMenuClick={() => setMobileOpen(true)}
          />

          <main className="flex-1 p-5 sm:p-8">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
