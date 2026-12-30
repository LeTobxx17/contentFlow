
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Coins,
  Zap,
  Search,
  RefreshCw,
  Cpu,
  Clock,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useGetAIUsageHistoryQuery } from "@/redux/api/aiUsageApi";

type UsageFilter = "all" | "successful" | "failed";

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(value);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function AIUsagePage() {
  const { data: usage = [], isLoading, isError, refetch, isFetching } =
    useGetAIUsageHistoryQuery();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UsageFilter>("all");

  const statistics = useMemo(() => {
    const successful = usage.filter((item) => item.isSuccessful);
    const failed = usage.filter((item) => !item.isSuccessful);

    return {
      total: usage.length,
      successful: successful.length,
      failed: failed.length,
      tokens: usage.reduce((sum, item) => sum + item.totalTokens, 0),
      cost: usage.reduce((sum, item) => sum + item.estimatedCost, 0),
    };
  }, [usage]);

  const dailyUsage = useMemo(() => {
    const grouped = new Map<
      string,
      { date: string; requests: number; tokens: number }
    >();

    usage.forEach((item) => {
      const date = formatDate(item.createdAt);
      const existing = grouped.get(date) ?? {
        date,
        requests: 0,
        tokens: 0,
      };

      existing.requests += 1;
      existing.tokens += item.totalTokens;

      grouped.set(date, existing);
    });

    return Array.from(grouped.values()).reverse();
  }, [usage]);

  const tokenUsage = useMemo(() => {
    return [
      {
        name: "Prompt tokens",
        tokens: usage.reduce((sum, item) => sum + item.promptTokens, 0),
      },
      {
        name: "Completion tokens",
        tokens: usage.reduce((sum, item) => sum + item.completionTokens, 0),
      },
    ];
  }, [usage]);

  const modelUsage = useMemo(() => {
    const grouped = new Map<string, number>();

    usage.forEach((item) => {
      grouped.set(item.model, (grouped.get(item.model) ?? 0) + 1);
    });

    return Array.from(grouped.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [usage]);

  const filteredUsage = useMemo(() => {
    return usage.filter((item) => {
      const matchesSearch =
        item.model.toLowerCase().includes(search.toLowerCase()) ||
        item.taskType.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "successful" && item.isSuccessful) ||
        (filter === "failed" && !item.isSuccessful);

      return matchesSearch && matchesFilter;
    });
  }, [usage, search, filter]);

  const stats = [
    {
      label: "Total requests",
      value: formatNumber(statistics.total),
      icon: Activity,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Successful",
      value: formatNumber(statistics.successful),
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Failed",
      value: formatNumber(statistics.failed),
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Total tokens",
      value: formatNumber(statistics.tokens),
      icon: Zap,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-3 h-7 w-7 animate-spin text-indigo-600" />
          <p className="text-sm text-gray-500">Loading AI usage...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load AI usage
        </h2>
        <p className="mt-1 text-sm text-red-600">
          Something went wrong while retrieving your usage history.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-indigo-600">
            Analytics
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            AI Usage
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor your AI generation activity, tokens and estimated costs.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-gray-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Cost overview */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3">
            <Coins className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Estimated AI cost</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {formatCurrency(statistics.cost)}
            </h2>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Based on the estimated costs returned by your AI provider.
        </p>
      </div>

      {usage.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
            <Cpu className="h-7 w-7 text-gray-500" />
          </div>
          <h3 className="font-semibold text-gray-900">
            No AI usage yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Your AI generation statistics and history will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="mb-6">
                <h2 className="font-semibold text-gray-900">
                  AI usage trend
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Requests and tokens by day
                </p>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyUsage}>
                    <defs>
                      <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="requests"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="url(#usageGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="mb-6">
                <h2 className="font-semibold text-gray-900">
                  Token consumption
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Prompt tokens versus completion tokens
                </p>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tokenUsage}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="tokens"
                      fill="#6366f1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Model breakdown and success rate */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold text-gray-900">
                Model distribution
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Requests by AI model
              </p>

              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={modelUsage}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {modelUsage.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={
                            ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4"][
                              index % 5
                            ]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                {modelUsage.map((model) => (
                  <div
                    key={model.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-600">{model.name}</span>
                    <span className="font-medium text-gray-900">
                      {model.value} requests
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold text-gray-900">
                Generation performance
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Successful versus failed requests
              </p>

              <div className="mt-8 space-y-6">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-600">Successful</span>
                    <span className="font-semibold text-emerald-600">
                      {statistics.successful}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${
                          statistics.total
                            ? (statistics.successful / statistics.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-600">Failed</span>
                    <span className="font-semibold text-red-600">
                      {statistics.failed}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{
                        width: `${
                          statistics.total
                            ? (statistics.failed / statistics.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">Success rate</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {statistics.total
                      ? `${(
                          (statistics.successful / statistics.total) *
                          100
                        ).toFixed(1)}%`
                      : "0%"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Usage history */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Usage history
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your AI generation requests
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search model or task..."
                      className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 sm:w-64"
                    />
                  </div>

                  <select
                    value={filter}
                    onChange={(event) =>
                      setFilter(event.target.value as UsageFilter)
                    }
                    className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="all">All requests</option>
                    <option value="successful">Successful</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Model / Task</th>
                    <th className="px-5 py-4">Tokens</th>
                    <th className="px-5 py-4">Cost</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredUsage.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {item.model}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.taskType}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {formatNumber(item.totalTokens)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Prompt: {formatNumber(item.promptTokens)} · Output:{" "}
                          {formatNumber(item.completionTokens)}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-900">
                        {formatCurrency(item.estimatedCost)}
                      </td>

                      <td className="px-5 py-4">
                        {item.isSuccessful ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Successful
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        <span className="inline-flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {formatDate(item.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {filteredUsage.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-gray-500"
                      >
                        No usage records match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
              Showing {filteredUsage.length} of {usage.length} records
            </div>
          </div>
        </>
      )}
    </div>
  );
}
