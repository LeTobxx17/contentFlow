
"use client";

import Link from "next/link";
import {
  Plus,
  FileText,
  CheckCircle2,
  Clock3,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

const stats = [
  { label: "Total content", value: "0", icon: FileText },
  { label: "Published", value: "0", icon: CheckCircle2 },
  { label: "Drafts", value: "0", icon: Clock3 },
  { label: "Content ideas", value: "0", icon: Lightbulb },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-9">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Your workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Welcome back{user?.fullName ? `, ${user.fullName}` : ""}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Here's an overview of your content activities.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={17} /> Create content
        </Link>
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
              <p className="mt-2 text-xs text-gray-400">Your workspace activity</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent content</h2>
            <Link href="/library" className="text-sm text-gray-500 hover:text-black">
              View library <ArrowUpRight size={15} className="inline" />
            </Link>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <FileText size={30} className="text-gray-300" />
            <p className="mt-4 font-medium">No content yet</p>
            <p className="mt-2 max-w-xs text-sm text-gray-500">
              Your generated and saved content will appear here.
            </p>
            <Link href="/create" className="mt-5 text-sm font-semibold underline underline-offset-4">
              Create your first content
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Quick actions</h2>

          <div className="mt-5 space-y-3">
            {[
              ["Create content", "/create"],
              ["Explore content ideas", "/ideas"],
              ["Manage campaigns", "/campaigns"],
              ["Set up your brand", "/brand"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-4 text-sm hover:bg-gray-50"
              >
                {label}
                <ArrowUpRight size={16} className="text-gray-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
