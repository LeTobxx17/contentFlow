
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Search,
  ShieldCheck,
  Clock,
  RefreshCw,
  User,
  Globe,
  FileText,
} from "lucide-react";
import { useGetAdminActivitiesQuery } from "@/redux/api/adminActivityApi";

export default function AdminActivitiesPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("All");

  const {
    data: activities = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetAdminActivitiesQuery();

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        activity.adminName.toLowerCase().includes(searchValue) ||
        activity.action.toLowerCase().includes(searchValue) ||
        (activity.description ?? "").toLowerCase().includes(searchValue) ||
        (activity.entityType ?? "").toLowerCase().includes(searchValue);

      const matchesAction =
        actionFilter === "All" || activity.action === actionFilter;

      return matchesSearch && matchesAction;
    });
  }, [activities, search, actionFilter]);

  const uniqueActions = useMemo(
    () => [...new Set(activities.map((activity) => activity.action))],
    [activities]
  );

  const todayActivities = activities.filter((activity) => {
    const activityDate = new Date(activity.createdAt);
    const today = new Date();

    return activityDate.toDateString() === today.toDateString();
  }).length;

  const uniqueAdmins = new Set(
    activities.map((activity) => activity.adminUserId)
  ).size;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={22} className="text-gray-700" />
            <h1 className="text-2xl font-semibold text-gray-950">
              Admin Activities
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Monitor administrative actions and platform activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total activities</p>
            <Activity size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {isLoading ? "..." : activities.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Today's activities</p>
            <Clock size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {isLoading ? "..." : todayActivities}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Active administrators</p>
            <ShieldCheck size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {isLoading ? "..." : uniqueAdmins}
          </h2>
        </div>
      </div>

      {/* Activity List */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Activity History
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              A record of administrative actions.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black"
              />
            </div>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="All">All actions</option>
              {uniqueActions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading administrative activities...
          </div>
        )}

        {isError && (
          <div className="p-12 text-center">
            <p className="text-sm text-red-600">
              Unable to load activities.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 text-sm font-medium underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && filteredActivities.length === 0 && (
          <div className="p-12 text-center">
            <Activity size={30} className="mx-auto text-gray-300" />
            <p className="mt-3 text-sm font-medium text-gray-700">
              No activities found
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Administrative activities will appear here when available.
            </p>
          </div>
        )}

        {!isLoading && !isError && filteredActivities.length > 0 && (
          <div className="divide-y divide-gray-100">
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                    <User size={18} className="text-gray-600" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {activity.adminName}
                      </p>

                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                        {activity.action}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-600">
                      {activity.description || "No description provided."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                      {activity.entityType && (
                        <span className="inline-flex items-center gap-1.5">
                          <FileText size={13} />
                          {activity.entityType}
                        </span>
                      )}

                      {activity.entityId && (
                        <span>
                          Entity ID: {activity.entityId}
                        </span>
                      )}

                      {activity.ipAddress && (
                        <span className="inline-flex items-center gap-1.5">
                          <Globe size={13} />
                          {activity.ipAddress}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs text-gray-500">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !isError && filteredActivities.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4">
            <p className="text-xs text-gray-500">
              Showing {filteredActivities.length} of {activities.length} activities
            </p>
          </div>
        )}
      </section>
    </div>
  );
}