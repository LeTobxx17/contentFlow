
"use client";

import {
  Users,
  FileText,
  Activity,
  CreditCard,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  { label: "Total users", value: "0", icon: Users },
  { label: "Total content", value: "0", icon: FileText },
  { label: "AI requests", value: "0", icon: Activity },
  { label: "Subscriptions", value: "0", icon: CreditCard },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-9">
      <div>
        <p className="text-sm text-gray-500">Platform overview</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Admin dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Monitor users, platform activity and system performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <Icon size={19} className="text-gray-400" />
              </div>
              <p className="mt-5 text-3xl font-semibold">{stat.value}</p>
              <p className="mt-2 text-xs text-gray-400">Platform overview</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Recent platform activity</h2>

          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <Activity size={28} className="text-gray-300" />
            <p className="mt-4 font-medium">No activity available</p>
            <p className="mt-2 text-sm text-gray-500">
              Platform activity will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Administration</h2>

          <div className="mt-5 space-y-3">
            {[
              ["Manage users", "/admin/users"],
              ["Manage subscriptions", "/admin/subscriptions"],
              ["AI usage", "/admin/usage"],
              ["System settings", "/admin/settings"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-4 text-sm hover:bg-gray-50"
              >
                {label}
                <ArrowUpRight size={16} className="text-gray-400" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
