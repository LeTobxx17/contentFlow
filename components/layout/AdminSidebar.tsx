
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Activity,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "ADMINISTRATION",
    items: [
      { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
      { label: "AI Usage", href: "/admin/usage", icon: Activity },
      { label: "Activities", href: "/admin/activities", icon: Activity },
    ],
  },
];

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({
  mobileOpen = false,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-800 bg-[#111111] text-white transition-transform lg:static lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-20 items-center justify-between border-b border-gray-800 px-6">
        <Link href="/admin/dashboard" className="text-xl font-bold tracking-tight">
          Julesora<span className="text-gray-500">™.</span>
        </Link>

        <button onClick={onClose} className="lg:hidden">
          <X size={20} />
        </button>
      </div>

      <div className="border-b border-gray-800 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-black">
            <ShieldCheck size={19} />
          </div>
          <div>
            <p className="text-sm font-medium">Administration</p>
            <p className="text-xs text-gray-500">Platform management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-8 px-4 py-8">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-4 px-3 text-[10px] font-semibold tracking-widest text-gray-500">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                      active
                        ? "bg-white font-medium text-black"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-800 p-4">
        <Link
          href="/admin/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
            pathname === "/admin/settings"
              ? "bg-white text-black"
              : "text-gray-400 hover:bg-gray-800 hover:text-white"
          }`}
        >
          <Settings size={18} />
          System Settings
        </Link>
      </div>
    </aside>
  );
}
