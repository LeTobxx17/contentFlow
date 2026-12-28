"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  FileText,
  Lightbulb,
  CalendarDays,
  FolderOpen,
  Megaphone,
  Target,
  Layers3,
  Settings,
  Send,
  FileStack,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Create Content", href: "/create", icon: Sparkles },
      { label: "Content Library", href: "/library", icon: FileText },
      { label: "Content Ideas", href: "/ideas", icon: Lightbulb },
      { label: "Templates", href: "/templates", icon: FileStack },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Calendar", href: "/calendar", icon: CalendarDays },
      { label: "Campaigns", href: "/campaigns", icon: Megaphone },
      { label: "Brand Profile", href: "/brand", icon: FolderOpen },
      { label: "Content Pillars", href: "/pillars", icon: Layers3 },
      { label: "SEO", href: "/seo", icon: Target },
      {label: "Publishing", href: "/publishing", icon: Send},
    ],
  },
];

interface UserSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function UserSidebar({
  mobileOpen = false,
  onClose,
}: UserSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-800 bg-[#111111] text-white transition-transform lg:static lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-20 items-center justify-between border-b border-gray-800 px-6">
        <Link href="/dashboard" className="text-xl font-bold tracking-tight">
          ContentFlow<span className="text-gray-500">.</span>
        </Link>

        <button onClick={onClose} className="lg:hidden">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-8">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-4 px-3 text-[10px] font-semibold tracking-widest text-gray-500">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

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
          href="/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
            pathname === "/settings"
              ? "bg-white text-black"
              : "text-gray-400 hover:bg-gray-800 hover:text-white"
          }`}
        >
          <Settings size={18} />
          Settings
        </Link>
      </div>
    </aside>
  );
}