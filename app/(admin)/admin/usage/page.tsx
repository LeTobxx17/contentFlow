
"use client";

import { useState } from "react";
import { Search, Sparkles, Activity } from "lucide-react";

const usageRecords = [
  { id: 1, user: "john@example.com", feature: "Blog Generation", model: "GPT Model", tokens: "4,250", date: "Dec 23, 2026", status: "Success" },
  { id: 2, user: "mary@example.com", feature: "Social Post", model: "GPT Model", tokens: "850", date: "Dec 23, 2026", status: "Success" },
  { id: 3, user: "david@example.com", feature: "Email Copy", model: "GPT Model", tokens: "1,600", date: "Dec 22, 2026", status: "Failed" },
  { id: 4, user: "sarah@example.com", feature: "Marketing Copy", model: "GPT Model", tokens: "2,100", date: "Dec 22, 2026", status: "Success" },
];

export default function AdminUsagePage() {
  const [search, setSearch] = useState("");

  const filteredRecords = usageRecords.filter((record) =>
    record.user.toLowerCase().includes(search.toLowerCase()) ||
    record.feature.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-950">AI Usage</h1>
        <p className="mt-2 text-sm text-gray-500">
          Monitor AI activity, token consumption and generation requests.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total requests</p>
          <h2 className="mt-2 text-2xl font-semibold">12,450</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Successful requests</p>
          <h2 className="mt-2 text-2xl font-semibold">12,120</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Tokens consumed</p>
          <h2 className="mt-2 text-2xl font-semibold">2.4M</h2>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Failed requests</p>
          <h2 className="mt-2 text-2xl font-semibold">330</h2>
        </div>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-3">
          <Activity size={20} />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Usage overview
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Sample monthly activity distribution.
            </p>
          </div>
        </div>

        <div className="flex h-52 items-end gap-3 border-b border-gray-100 px-2">
          {[45, 65, 40, 75, 55, 90, 68, 82, 50, 72, 95, 60].map(
            (height, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full max-w-12 rounded-t-md bg-gray-800"
                  style={{ height: `${height}%` }}
                />
                <span className="text-[10px] text-gray-400">
                  {index + 1}
                </span>
              </div>
            )
          )}
        </div>
        <p className="mt-3 text-xs text-gray-400">Days of the month</p>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Recent AI requests
            </h2>
          </div>

          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search usage..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">User</th>
                <th className="px-5 py-4 font-medium">Feature</th>
                <th className="px-5 py-4 font-medium">Model</th>
                <th className="px-5 py-4 font-medium">Tokens</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td className="px-5 py-4 text-sm text-gray-700">{record.user}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{record.feature}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{record.model}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{record.tokens}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{record.date}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${
                      record.status === "Success"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-red-50 text-red-700"
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRecords.length === 0 && (
            <div className="p-10 text-center text-sm text-gray-500">
              No usage records found.
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <Sparkles size={20} />
        <div>
          <h3 className="text-sm font-medium text-gray-900">AI provider configuration</h3>
          <p className="mt-1 text-xs text-gray-500">
            Model configuration and provider costs will be managed securely by the backend.
          </p>
        </div>
      </div>
    </div>
  );
}
