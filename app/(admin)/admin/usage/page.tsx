
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Activity,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Coins,
  Zap,
  Cpu,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { useGetAdminAIUsageQuery } from "@/redux/api/adminAIUsageApi";

export default function AdminUsagePage() {
  const [search, setSearch] = useState("");

  const {
    data: usageRecords = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAdminAIUsageQuery();

  // Summary analytics
  const totalRequests = usageRecords.length;

  const successfulRequests = usageRecords.filter(
    (record) => record.isSuccessful
  ).length;

  const failedRequests = usageRecords.filter(
    (record) => !record.isSuccessful
  ).length;

  const totalTokens = usageRecords.reduce(
    (total, record) => total + record.totalTokens,
    0
  );

  const totalCost = usageRecords.reduce(
    (total, record) => total + record.estimatedCost,
    0
  );

  const successRate =
    totalRequests > 0
      ? (successfulRequests / totalRequests) * 100
      : 0;

  // Daily request analytics
  const dailyUsage = useMemo(() => {
    const grouped: Record<
      string,
      { date: string; requests: number; successful: number; failed: number }
    > = {};

    usageRecords.forEach((record) => {
      const date = new Date(record.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const dateKey = date.toISOString().slice(0, 10);

      if (!grouped[dateKey]) {
        grouped[dateKey] = {
          date: date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
          }),
          requests: 0,
          successful: 0,
          failed: 0,
        };
      }

      grouped[dateKey].requests += 1;

      if (record.isSuccessful) {
        grouped[dateKey].successful += 1;
      } else {
        grouped[dateKey].failed += 1;
      }
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([, value]) => value);
  }, [usageRecords]);

  // Token consumption by AI model
  const modelUsage = useMemo(() => {
    const grouped: Record<string, number> = {};

    usageRecords.forEach((record) => {
      const model = record.model || "Unknown model";

      grouped[model] = (grouped[model] || 0) + record.totalTokens;
    });

    return Object.entries(grouped)
      .map(([model, tokens]) => ({
        model,
        tokens,
      }))
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, 6);
  }, [usageRecords]);

  // Search records
  const filteredRecords = usageRecords.filter((record) => {
    const searchValue = search.toLowerCase();

    return (
      record.userName.toLowerCase().includes(searchValue) ||
      record.userEmail.toLowerCase().includes(searchValue) ||
      record.taskType.toLowerCase().includes(searchValue) ||
      record.model.toLowerCase().includes(searchValue)
    );
  });

  const formatNumber = (value: number) =>
    new Intl.NumberFormat("en-US").format(value);

  const formatCost = (value: number) =>
    value.toFixed(6);

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Invalid date";

    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-gray-500" size={28} />
          <p className="mt-3 text-sm text-gray-500">
            Loading AI usage analytics...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
        <XCircle className="mx-auto text-red-500" size={30} />
        <h2 className="mt-3 font-semibold text-gray-900">
          Unable to load AI usage
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Something went wrong while retrieving platform AI usage records.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-5 rounded-lg bg-black px-5 py-2.5 text-sm text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            AI Usage
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor platform AI activity, token consumption and generation costs.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total requests</p>
            <Activity size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {formatNumber(totalRequests)}
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            All recorded AI requests
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Successful requests</p>
            <CheckCircle2 size={19} className="text-green-600" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {formatNumber(successfulRequests)}
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            {successRate.toFixed(1)}% success rate
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Tokens consumed</p>
            <Zap size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {formatNumber(totalTokens)}
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            Prompt and completion tokens
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Estimated AI cost</p>
            <Coins size={19} className="text-gray-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-gray-950">
            {formatCost(totalCost)}
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            Sum of recorded estimated costs
          </p>
        </div>

      </div>

      {/* Success and failure overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Generation performance
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Successful and failed AI generation requests.
            </p>
          </div>
          <Sparkles size={20} className="text-gray-400" />
        </div>

        <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-gray-100">
          {totalRequests > 0 && (
            <>
              <div
                className="bg-gray-900 transition-all"
                style={{ width: `${successRate}%` }}
              />
              <div
                className="bg-red-400 transition-all"
                style={{ width: `${100 - successRate}%` }}
              />
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-900" />
            <span className="text-xs text-gray-500">
              Successful: {formatNumber(successfulRequests)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="text-xs text-gray-500">
              Failed: {formatNumber(failedRequests)}
            </span>
          </div>
        </div>
      </section>

      {/* Analytics charts */}
      <div className="grid gap-5 xl:grid-cols-2">

        {/* Daily requests bar chart */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Daily AI activity
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Requests recorded across the latest 14 active days.
              </p>
            </div>
            <Activity size={19} className="text-gray-400" />
          </div>

          {dailyUsage.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={dailyUsage}
                margin={{ top: 10, right: 5, left: -20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eeeeee"
                />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ fill: "#f9fafb" }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    fontSize: "12px",
                  }}
                />

                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "15px" }}
                />

                <Bar
                  dataKey="successful"
                  name="Successful"
                  stackId="requests"
                  fill="#171717"
                  radius={[0, 0, 0, 0]}
                />

                <Bar
                  dataKey="failed"
                  name="Failed"
                  stackId="requests"
                  fill="#f87171"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
              No daily activity available yet.
            </div>
          )}
        </section>

        {/* Model token consumption */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Token consumption by model
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Models ranked by total tokens consumed.
              </p>
            </div>
            <Cpu size={19} className="text-gray-400" />
          </div>

          {modelUsage.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={modelUsage}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#eeeeee"
                />

                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat("en", {
                      notation: "compact",
                    }).format(value)
                  }
                />

                <YAxis
                  type="category"
                  dataKey="model"
                  width={115}
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value)),
                    "Tokens",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    fontSize: "12px",
                  }}
                />

                <Bar
                  dataKey="tokens"
                  name="Tokens"
                  fill="#171717"
                  radius={[0, 5, 5, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
              No model usage available yet.
            </div>
          )}
        </section>

      </div>

      {/* Recent AI requests */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              AI usage history
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredRecords.length} of {totalRequests} records
            </p>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users, tasks or models..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-black sm:w-72"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">

            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Subscriber</th>
                <th className="px-5 py-4 font-medium">Task</th>
                <th className="px-5 py-4 font-medium">Model</th>
                <th className="px-5 py-4 font-medium">Prompt tokens</th>
                <th className="px-5 py-4 font-medium">Completion</th>
                <th className="px-5 py-4 font-medium">Total tokens</th>
                <th className="px-5 py-4 font-medium">Cost</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="transition hover:bg-gray-50">

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-800">
                      {record.userName || "Unknown user"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {record.userEmail}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-700">
                    {record.taskType}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-700">
                    {record.model}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {formatNumber(record.promptTokens)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {formatNumber(record.completionTokens)}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-gray-800">
                    {formatNumber(record.totalTokens)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {formatCost(record.estimatedCost)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(record.createdAt)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                        record.isSuccessful
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {record.isSuccessful ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <XCircle size={12} />
                      )}

                      {record.isSuccessful ? "Success" : "Failed"}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

          {filteredRecords.length === 0 && (
            <div className="p-12 text-center">
              <Search className="mx-auto text-gray-300" size={28} />
              <p className="mt-3 text-sm font-medium text-gray-700">
                No usage records found
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Try another search term.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Provider information */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <Sparkles size={20} className="shrink-0 text-gray-500" />
        <div>
          <h3 className="text-sm font-medium text-gray-900">
            AI provider configuration
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Model configuration and provider costs are managed securely by the backend.
          </p>
        </div>
      </div>

    </div>
  );
}