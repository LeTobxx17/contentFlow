
"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  Activity,
  ShieldCheck,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import { useGetAdminUsersQuery } from "@/redux/api/adminUserApi";
import { useGetAdminActivitiesQuery } from "@/redux/api/adminActivityApi";

export default function AdminDashboardPage() {
  const {
    data: users = [],
    isLoading: usersLoading,
    isError: usersError,
    refetch: refetchUsers,
  } = useGetAdminUsersQuery();

  const {
    data: activities = [],
    isLoading: activitiesLoading,
    isError: activitiesError,
    refetch: refetchActivities,
  } = useGetAdminActivitiesQuery();

  const isLoading = usersLoading || activitiesLoading;
  const hasError = usersError || activitiesError;

  const activeUsers = users.filter((user) => user.isActive).length;

  const totalContent = users.reduce(
    (total, user) => total + user.totalContents,
    0
  );

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [activities]);

  const stats = [
    {
      label: "Total users",
      value: users.length,
      icon: Users,
      description: "Registered platform users",
    },
    {
      label: "Active users",
      value: activeUsers,
      icon: ShieldCheck,
      description: "Currently active accounts",
    },
    {
      label: "Total content",
      value: totalContent,
      icon: FileText,
      description: "Content created by users",
    },
    {
      label: "Admin activities",
      value: activities.length,
      icon: Activity,
      description: "Recorded administrative actions",
    },
  ];

  const formatDate = (date: string) =>
    new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const refreshDashboard = () => {
    refetchUsers();
    refetchActivities();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-9">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Platform overview
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950">
            Admin dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor users, content and administrative activities.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshDashboard}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error state */}
      {hasError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">
            Some dashboard information could not be loaded.
          </p>

          <button
            type="button"
            onClick={refreshDashboard}
            className="text-sm font-medium text-red-700 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {stat.label}
                </p>

                <Icon size={19} className="text-gray-400" />
              </div>

              <p className="mt-5 text-3xl font-semibold text-gray-950">
                {isLoading ? "..." : stat.value.toLocaleString()}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dashboard sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent activities */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <div>
              <h2 className="font-semibold text-gray-950">
                Recent platform activity
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Latest administrative actions.
              </p>
            </div>

            <Link
              href="/admin/activities"
              className="text-xs font-medium text-gray-600 hover:text-black"
            >
              View all
            </Link>
          </div>

          {activitiesLoading && (
            <div className="flex min-h-56 items-center justify-center text-sm text-gray-500">
              Loading activities...
            </div>
          )}

          {activitiesError && (
            <div className="flex min-h-56 items-center justify-center text-sm text-red-600">
              Unable to load activities.
            </div>
          )}

          {!activitiesLoading &&
            !activitiesError &&
            recentActivities.length === 0 && (
              <div className="flex min-h-56 flex-col items-center justify-center text-center">
                <Activity size={28} className="text-gray-300" />

                <p className="mt-4 font-medium text-gray-800">
                  No activity available
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Administrative activity will appear here.
                </p>
              </div>
            )}

          {!activitiesLoading &&
            !activitiesError &&
            recentActivities.length > 0 && (
              <div className="divide-y divide-gray-100">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 p-5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <Activity
                        size={16}
                        className="text-gray-600"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.adminName}
                        </p>

                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                          {activity.action}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-500">
                        {activity.description || "No description provided."}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>

        {/* Administration shortcuts */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold text-gray-950">
            Administration
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage your platform from one place.
          </p>

          <div className="mt-5 space-y-3">
            {[
              ["Manage users", "/admin/users"],
              ["Admin activities", "/admin/activities"],
              ["Manage subscriptions", "/admin/subscriptions"],
              ["AI usage", "/admin/usage"],
              ["System settings", "/admin/settings"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-4 text-sm text-gray-700 transition hover:bg-gray-50 hover:text-black"
              >
                {label}

                <ArrowUpRight
                  size={16}
                  className="text-gray-400"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
