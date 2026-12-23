
"use client";

import { useState } from "react";
import { CreditCard, Search } from "lucide-react";

const subscriptions = [
  { id: 1, user: "John Smith", email: "john@example.com", plan: "Pro", amount: "$29", status: "Active", renewal: "Jan 15, 2027" },
  { id: 2, user: "Mary Johnson", email: "mary@example.com", plan: "Starter", amount: "$9", status: "Active", renewal: "Jan 18, 2027" },
  { id: 3, user: "David Williams", email: "david@example.com", plan: "Pro", amount: "$29", status: "Cancelled", renewal: "Expired" },
  { id: 4, user: "Sarah Brown", email: "sarah@example.com", plan: "Enterprise", amount: "$99", status: "Active", renewal: "Feb 02, 2027" },
];

export default function AdminSubscriptionsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredSubscriptions = subscriptions.filter((item) => {
    const matchesSearch =
      item.user.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">Subscriptions</h1>
        <p className="mt-2 text-sm text-gray-500">
          Monitor plans, subscription activity and recurring revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active subscriptions</p>
          <h2 className="mt-2 text-2xl font-semibold">3</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Monthly recurring revenue</p>
          <h2 className="mt-2 text-2xl font-semibold">$137</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Cancelled subscriptions</p>
          <h2 className="mt-2 text-2xl font-semibold">1</h2>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              All subscriptions
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subscribers..."
                className="rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Subscriber</th>
                <th className="px-5 py-4 font-medium">Plan</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Next renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSubscriptions.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-900">{item.user}</p>
                    <p className="mt-1 text-xs text-gray-500">{item.email}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{item.plan}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{item.amount}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${
                      item.status === "Active"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-50 text-red-700"
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{item.renewal}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSubscriptions.length === 0 && (
            <div className="p-10 text-center text-sm text-gray-500">
              No subscriptions found.
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <CreditCard size={20} className="text-gray-700" />
        <div>
          <h3 className="text-sm font-medium text-gray-900">Payment management</h3>
          <p className="mt-1 text-xs text-gray-500">
            Payment processing and billing history will be connected through the payment provider.
          </p>
        </div>
      </div>
    </div>
  );
}
