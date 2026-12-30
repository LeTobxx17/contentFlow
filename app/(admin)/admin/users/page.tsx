"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import {
  useGetAdminUsersQuery,
  useUpdateAdminUserRoleMutation,
  useUpdateAdminUserStatusMutation,
} from "@/redux/api/adminUserApi";

type UserFilter = "All" | "Active" | "Suspended";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UserFilter>("All");

  const {
    data: users = [],
    isLoading,
    isError,
    error,
  } = useGetAdminUsersQuery();

  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateAdminUserStatusMutation();

  const [updateRole, { isLoading: isUpdatingRole }] =
    useUpdateAdminUserRoleMutation();

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.fullName.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const status = user.isActive ? "Active" : "Suspended";

      const matchesFilter = filter === "All" || status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  const activeUsers = users.filter((user) => user.isActive).length;
  const suspendedUsers = users.filter((user) => !user.isActive).length;

  const handleStatusChange = async (
    userId: string,
    currentStatus: boolean
  ) => {
    try {
      await updateStatus({
        userId,
        isActive: !currentStatus,
      }).unwrap();
    } catch {
      // The API error is handled by the mutation result.
    }
  };

  const handleRoleChange = async (
    userId: string,
    role: string
  ) => {
    const roleValue = role === "Admin" ? 2 : 1;

    try {
      await updateRole({
        userId,
        request: {
          role: roleValue,
        },
      }).unwrap();
    } catch {
      // The API error is handled by the mutation result.
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">
          Users
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage registered users and their platform access.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total users</p>

          <h2 className="mt-2 text-2xl font-semibold">
            {isLoading ? "..." : users.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active users</p>

          <h2 className="mt-2 text-2xl font-semibold">
            {isLoading ? "..." : activeUsers}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Suspended users</p>

          <h2 className="mt-2 text-2xl font-semibold">
            {isLoading ? "..." : suspendedUsers}
          </h2>
        </div>
      </div>

      {/* Users table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as UserFilter)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
          >
            <option value="All">All users</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        {isLoading && (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading users...
          </div>
        )}

        {isError && (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">
              Unable to load users. Please try again.
            </p>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">User</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Activity</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {user.fullName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleRoleChange(user.id, e.target.value)
                        }
                        disabled={isUpdatingRole}
                        className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none disabled:opacity-50"
                      >
                        <option value="Subscriber">Subscriber</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          user.isActive
                            ? "bg-gray-100 text-gray-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1 text-xs text-gray-500">
                        <p>{user.totalContents} contents</p>
                        <p>{user.totalCampaigns} campaigns</p>
                        <p>{user.totalIdeas} ideas</p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() =>
                          handleStatusChange(user.id, user.isActive)
                        }
                        className="text-xs font-medium text-gray-700 underline underline-offset-4 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUsers.length === 0 && (
              <div className="p-10 text-center">
                <Users
                  size={28}
                  className="mx-auto text-gray-300"
                />

                <p className="mt-3 text-sm text-gray-500">
                  No users found.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}