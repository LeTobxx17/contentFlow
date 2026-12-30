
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

import {
  useGetContentsQuery,
  ContentStatus,
} from "@/redux/api/contentApi";

import { useGetIdeasQuery } from "@/redux/api/ideaApi";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getStatusStyle(status: number) {
  switch (status) {
    case ContentStatus.Published:
      return "bg-green-50 text-green-700";
    case ContentStatus.Scheduled:
      return "bg-blue-50 text-blue-700";
    case ContentStatus.Draft:
      return "bg-yellow-50 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

function getStatusLabel(status: number) {
  switch (status) {
    case ContentStatus.Published:
      return "Published";
    case ContentStatus.Scheduled:
      return "Scheduled";
    case ContentStatus.Draft:
      return "Draft";
    case ContentStatus.Archived:
      return "Archived";
    default:
      return "Unknown";
  }
}

export default function DashboardPage() {
  const { user } = useAuth();

  // TOTAL CONTENT AND RECENT CONTENT
  const {
    data: contentData,
    isLoading: contentLoading,
    isError: contentError,
  } = useGetContentsQuery({
    page: 1,
    pageSize: 5,
  });

  // TOTAL DRAFTS
  const {
    data: draftData,
    isLoading: draftsLoading,
  } = useGetContentsQuery({
    page: 1,
    pageSize: 1,
    status: ContentStatus.Draft,
  });

  // TOTAL PUBLISHED CONTENT
  const {
    data: publishedData,
    isLoading: publishedLoading,
  } = useGetContentsQuery({
    page: 1,
    pageSize: 1,
    status: ContentStatus.Published,
  });

  // CONTENT IDEAS
  const {
    data: ideasData,
    isLoading: ideasLoading,
    isError: ideasError,
  } = useGetIdeasQuery(undefined);

  const loading =
    contentLoading ||
    draftsLoading ||
    publishedLoading ||
    ideasLoading;

  const stats = [
    {
      label: "Total content",
      value: contentData?.totalCount ?? 0,
      icon: FileText,
      description: "Your saved content",
    },
    {
      label: "Published",
      value: publishedData?.totalCount ?? 0,
      icon: CheckCircle2,
      description: "Successfully published",
    },
    {
      label: "Drafts",
      value: draftData?.totalCount ?? 0,
      icon: Clock3,
      description: "Content waiting for publication",
    },
    {
      label: "Content ideas",
      value: ideasData?.length ?? 0,
      icon: Lightbulb,
      description: "Ideas in your workspace",
    },
  ];

  const recentContents = contentData?.items ?? [];

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8 lg:space-y-9">

      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-gray-500">
            Your workspace
          </p>

          <h1 className="mt-2 break-words text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl lg:text-3xl">
            Welcome back
            {user?.fullName ? `, ${user.fullName}` : ""}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Here's an overview of your content activities.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 sm:w-auto"
        >
          <Plus size={17} />
          Create content
        </Link>

      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="min-w-0 rounded-xl border border-gray-200 bg-white p-3.5 sm:p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="min-w-0 text-xs font-medium text-gray-500 sm:text-sm">
                  {stat.label}
                </p>

                <Icon
                  size={18}
                  className="shrink-0 text-gray-400"
                />

              </div>

              <p className="mt-4 text-2xl font-semibold tracking-tight text-gray-900 sm:mt-5 sm:text-3xl">
                {loading ? (
                  <span className="text-gray-300">...</span>
                ) : (
                  stat.value.toLocaleString()
                )}
              </p>

              <p className="mt-2 text-[10px] leading-relaxed text-gray-400 sm:text-xs">
                {stat.description}
              </p>

            </div>
          );
        })}

      </div>

      {/* RECENT CONTENT AND QUICK ACTIONS */}

      <div className="grid min-w-0 gap-5 lg:grid-cols-3 lg:gap-6">

        {/* RECENT CONTENT */}

        <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 lg:col-span-2">

          <div className="flex items-center justify-between gap-3">

            <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
              Recent content
            </h2>

            <Link
              href="/library"
              className="inline-flex shrink-0 items-center text-xs text-gray-500 transition hover:text-black sm:text-sm"
            >
              View library
              <ArrowUpRight size={15} className="ml-1" />
            </Link>

          </div>

          {contentLoading ? (

            <div className="flex min-h-48 items-center justify-center sm:min-h-64">
              <p className="text-sm text-gray-400">
                Loading your content...
              </p>
            </div>

          ) : contentError ? (

            <div className="flex min-h-48 flex-col items-center justify-center text-center sm:min-h-64">
              <p className="text-sm font-medium text-red-600">
                Unable to load recent content
              </p>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Please refresh the page and try again.
              </p>
            </div>

          ) : recentContents.length === 0 ? (

            <div className="flex min-h-48 flex-col items-center justify-center text-center sm:min-h-64">
              <FileText size={30} className="text-gray-300" />

              <p className="mt-4 text-sm font-medium">
                No content yet
              </p>

              <p className="mt-2 max-w-xs text-xs leading-relaxed text-gray-500 sm:text-sm">
                Your generated and saved content will appear here.
              </p>

              <Link
                href="/create"
                className="mt-5 text-sm font-semibold underline underline-offset-4"
              >
                Create your first content
              </Link>
            </div>

          ) : (

            <div className="mt-4 divide-y divide-gray-100">

              {recentContents.map((content) => (

                <div
                  key={content.id}
                  className="flex min-w-0 flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >

                  {/* CONTENT DETAILS */}

                  <div className="min-w-0 flex-1">

                    <p className="break-words text-sm font-medium leading-relaxed text-gray-900">
                      {content.title}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-gray-400 sm:text-xs">

                      <span>
                        {content.type}
                      </span>

                      <span>•</span>

                      <span>
                        {formatDate(content.updatedAt)}
                      </span>

                    </div>

                  </div>

                  {/* STATUS AND LINK */}

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">

                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-medium sm:text-xs ${getStatusStyle(content.status)}`}
                    >
                      {getStatusLabel(content.status)}
                    </span>

                    <Link
                      href="/library"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-black"
                      title="View library"
                    >
                      <ArrowUpRight size={17} />
                    </Link>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

        {/* QUICK ACTIONS */}

        <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-6">

          <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
            Quick actions
          </h2>

          <div className="mt-4 space-y-3 sm:mt-5">

            {[
              ["Create content", "/create"],
              ["Explore content ideas", "/ideas"],
              ["Manage campaigns", "/campaigns"],
              ["Set up your brand", "/brand"],
            ].map(([label, href]) => (

              <Link
                key={label}
                href={href}
                className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-3 text-xs transition hover:bg-gray-50 sm:px-4 sm:py-4 sm:text-sm"
              >

                <span className="min-w-0">
                  {label}
                </span>

                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-gray-400"
                />

              </Link>

            ))}

          </div>

        </div>

      </div>

      {/* SECONDARY ERROR NOTICE */}

      {(ideasError ||
        (draftsLoading === false &&
          publishedLoading === false &&
          contentError)) && (

        <p className="text-xs leading-relaxed text-red-500">
          Some dashboard information could not be loaded. Please refresh.
        </p>

      )}

    </div>
  );
}
