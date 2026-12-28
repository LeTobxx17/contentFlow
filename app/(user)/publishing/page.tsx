
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
  History,
  ExternalLink,
  X,
  Loader2,
  RefreshCw,
  Search,
  FileText,
  CalendarDays,
} from "lucide-react";

import {
  useGetPublishingHistoryQuery,
  useGetPostPublishingHistoryQuery,
  useMarkAsPublishedMutation,
  type PublishingLogResponse,
} from "@/redux/api/publishingApi";

import {
  useGetScheduledPostsQuery,
  type ScheduledPostResponse,
} from "@/redux/api/scheduledPostApi";

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "published":
      return "bg-green-50 text-green-700 border-green-200";

    case "failed":
      return "bg-red-50 text-red-700 border-red-200";

    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function getErrorMessage(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "data" in error
  ) {
    const data = error.data;

    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

export default function PublishingPage() {
  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    refetch: refetchHistory,
  } = useGetPublishingHistoryQuery();

  const {
    data: scheduledPosts = [],
    isLoading: scheduledLoading,
    refetch: refetchScheduled,
  } = useGetScheduledPostsQuery();

  const [markAsPublished, { isLoading: isPublishing }] =
    useMarkAsPublishedMutation();

  const [search, setSearch] = useState("");

  const [showPublishModal, setShowPublishModal] =
    useState(false);

  const [selectedPost, setSelectedPost] =
    useState<ScheduledPostResponse | null>(null);

  const [historyPostId, setHistoryPostId] =
    useState<string | null>(null);

  const [responseMessage, setResponseMessage] =
    useState("");

  const [externalPostId, setExternalPostId] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const {
    data: postHistory = [],
    isLoading: postHistoryLoading,
    isError: postHistoryError,
  } = useGetPostPublishingHistoryQuery(
    historyPostId ?? "",
    { skip: !historyPostId }
  );

  const pendingPosts = scheduledPosts.filter(
    (post) => post.status.toLowerCase() === "pending"
  );

  const publishedCount = history.filter(
    (item) => item.status.toLowerCase() === "published"
  ).length;

  const failedCount = history.filter(
    (item) => item.status.toLowerCase() === "failed"
  ).length;

  const filteredHistory = history.filter((item) => {
    const searchTerm = search.toLowerCase();

    return (
      item.contentTitle.toLowerCase().includes(searchTerm) ||
      item.platform.toLowerCase().includes(searchTerm) ||
      item.status.toLowerCase().includes(searchTerm)
    );
  });

  function openPublishModal(post: ScheduledPostResponse) {
    setSelectedPost(post);
    setResponseMessage("");
    setExternalPostId("");
    setActionError("");
    setShowPublishModal(true);
  }

  async function handleMarkAsPublished() {
    if (!selectedPost) return;

    setActionError("");

    try {
      await markAsPublished({
        scheduledPostId: selectedPost.id,
        data: {
          responseMessage: responseMessage.trim() || null,
          externalPostId: externalPostId.trim() || null,
        },
      }).unwrap();

      setShowPublishModal(false);
      setSelectedPost(null);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  }

  async function refreshData() {
    await Promise.all([
      refetchHistory(),
      refetchScheduled(),
    ]);
  }

  return (
    <div className="space-y-7 pb-10">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <Send size={15} />
            Workspace / Publishing
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Publishing
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your published content and manage publication records.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Publishing attempts
            </p>
            <History size={19} className="text-gray-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {history.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Total recorded attempts
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Published
            </p>
            <CheckCircle2 size={19} className="text-green-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {publishedCount}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Successful publication records
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Failed attempts
            </p>
            <AlertCircle size={19} className="text-red-500" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {failedCount}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Failed publication records
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Awaiting publication
            </p>
            <Clock size={19} className="text-amber-500" />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {pendingPosts.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Pending scheduled posts
          </p>
        </div>
      </div>

      {/* PENDING POSTS */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Ready for publishing
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Record posts that you have manually published.
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            {pendingPosts.length} pending
          </span>
        </div>

        {scheduledLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-gray-500">
            <Loader2 className="animate-spin" size={18} />
            Loading scheduled posts...
          </div>
        ) : pendingPosts.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <CalendarDays className="text-gray-500" size={22} />
            </div>

            <h3 className="font-medium text-gray-900">
              No pending posts
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Scheduled posts awaiting publication will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {pendingPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                    <FileText size={19} className="text-gray-600" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-medium text-gray-900">
                      {post.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      <span>{post.platform}</span>
                      <span>•</span>
                      <span>{formatDate(post.scheduledAt)}</span>
                    </div>

                    <span className="mt-2 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      {post.status}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openPublishModal(post)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
                >
                  <CheckCircle2 size={16} />
                  Mark as published
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PUBLISHING HISTORY */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Publishing history
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review your publication attempts and their results.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search publishing history..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400"
            />
          </div>
        </div>

        {historyLoading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-gray-500">
            <Loader2 size={18} className="animate-spin" />
            Loading publishing history...
          </div>
        ) : historyError ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={25} />
            <p className="font-medium text-gray-900">
              Unable to load publishing history
            </p>
            <button
              onClick={() => refetchHistory()}
              className="mt-3 text-sm font-medium text-gray-700 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <History className="mx-auto mb-3 text-gray-400" size={28} />

            <h3 className="font-medium text-gray-900">
              {search ? "No matching records" : "No publishing history yet"}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {search
                ? "Try another search term."
                : "Your publication records will appear here after you mark a post as published."}
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Content</th>
                    <th className="px-5 py-4 font-medium">Platform</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Attempt</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {item.contentTitle}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {item.platform}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        #{item.attemptNumber}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                        {formatDate(item.attemptedAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            setHistoryPostId(item.scheduledPostId)
                          }
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-black"
                        >
                          <History size={15} />
                          History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE LIST */}
            <div className="divide-y divide-gray-100 md:hidden">
              {filteredHistory.map((item) => (
                <div key={item.id} className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-gray-900">
                        {item.contentTitle}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.platform} • Attempt #{item.attemptNumber}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-500">
                      {formatDate(item.attemptedAt)}
                    </span>

                    <button
                      onClick={() =>
                        setHistoryPostId(item.scheduledPostId)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700"
                    >
                      View history
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* MARK AS PUBLISHED MODAL */}
      {showPublishModal && selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Confirm publication
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Record a post you have already published.
                </p>
              </div>

              <button
                onClick={() => setShowPublishModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-900">
                  {selectedPost.title}
                </p>

                <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span>{selectedPost.platform}</span>
                  <span>{formatDate(selectedPost.scheduledAt)}</span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  External post ID
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <input
                  value={externalPostId}
                  onChange={(e) => setExternalPostId(e.target.value)}
                  placeholder="Enter the social media post ID"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />

                <p className="mt-1 text-xs text-gray-400">
                  The ID assigned by the social platform, if available.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Publication note
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <textarea
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  rows={3}
                  placeholder="Add a note about this publication..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />
              </div>

              {actionError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {actionError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setShowPublishModal(false)}
                  disabled={isPublishing}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleMarkAsPublished}
                  disabled={isPublishing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Confirm published
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INDIVIDUAL POST HISTORY MODAL */}
      {historyPostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Publication history
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  All recorded attempts for this scheduled post.
                </p>
              </div>

              <button
                onClick={() => setHistoryPostId(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {postHistoryLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                  <Loader2 size={18} className="animate-spin" />
                  Loading post history...
                </div>
              ) : postHistoryError ? (
                <p className="py-8 text-center text-sm text-red-600">
                  Unable to load this post's history.
                </p>
              ) : postHistory.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  No publishing attempts recorded for this post.
                </p>
              ) : (
                postHistory.map((item: PublishingLogResponse) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {item.contentTitle}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.platform} • Attempt #{item.attemptNumber}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-gray-500">
                      {formatDate(item.attemptedAt)}
                    </p>

                    {item.responseMessage && (
                      <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                        {item.responseMessage}
                      </p>
                    )}

                    {item.externalPostId && (
                      <p className="mt-2 break-all text-xs text-gray-500">
                        External ID: {item.externalPostId}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
