
"use client";

import { useState } from "react";
import { Search, Users, MoreHorizontal } from "lucide-react";

const initialUsers = [
  { id: 1, name: "John Smith", email: "john@example.com", role: "Subscriber", status: "Active" },
  { id: 2, name: "Mary Johnson", email: "mary@example.com", role: "Subscriber", status: "Active" },
  { id: 3, name: "David Williams", email: "david@example.com", role: "Subscriber", status: "Suspended" },
  { id: 4, name: "Sarah Brown", email: "sarah@example.com", role: "Admin", status: "Active" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || user.status === filter;

    return matchesSearch && matchesFilter;
  });

  const toggleStatus = (id: number) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === id
          ? { ...user, status: user.status === "Active" ? "Suspended" : "Active" }
          : user
      )
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">Users</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage registered users and their platform access.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total users</p>
          <h2 className="mt-2 text-2xl font-semibold">{users.length}</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active users</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {users.filter((user) => user.status === "Active").length}
          </h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Suspended users</p>
          <h2 className="mt-2 text-2xl font-semibold">
            {users.filter((user) => user.status === "Suspended").length}
          </h2>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
          >
            <option value="All">All users</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">User</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Action</th>
                <th className="px-5 py-4 font-medium">More</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="mt-1 text-xs text-gray-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{user.role}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${
                      user.status === "Active"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-50 text-red-700"
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(user.id)}
                      className="text-xs font-medium text-gray-700 underline underline-offset-4 hover:text-black"
                    >
                      {user.status === "Active" ? "Suspend" : "Activate"}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button type="button" aria-label={`More options for ${user.name}`}>
                      <MoreHorizontal size={19} className="text-gray-500" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div className="p-10 text-center text-sm text-gray-500">
              No users found.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
