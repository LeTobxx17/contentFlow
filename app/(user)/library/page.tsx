
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  FileText,
  MoreHorizontal,
  Plus,
  Filter,
  Eye,
  Pencil,
  Archive,
  X,
  History,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

import {
  useGetContentsQuery,
  useGetContentQuery,
  useGetContentVersionsQuery,
  useUpdateContentMutation,
  useDeleteContentMutation,
  useRestoreContentVersionMutation,
  ContentStatus,
  ContentType,
} from "@/redux/api/contentApi";

const contentTypeLabels: Record<ContentType, string> = {
  [ContentType.SocialPost]: "Social Post",
  [ContentType.BlogArticle]: "Blog Article",
  [ContentType.MarketingCopy]: "Marketing Copy",
  [ContentType.EmailCopy]: "Email Copy",
  [ContentType.WebsiteCopy]: "Website Copy",
  [ContentType.ProductDescription]: "Product Description",
};

const contentStatusLabels: Record<ContentStatus, string> = {
  [ContentStatus.Draft]: "Draft",
  [ContentStatus.Scheduled]: "Scheduled",
  [ContentStatus.Published]: "Published",
  [ContentStatus.Archived]: "Archived",
};

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(
    null
  );

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [showVersions, setShowVersions] = useState(false);

  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [actionError, setActionError] = useState("");

  const statusFilter =
    filter === "Draft"
      ? ContentStatus.Draft
      : filter === "Published"
        ? ContentStatus.Published
        : filter === "Scheduled"
          ? ContentStatus.Scheduled
          : filter === "Archived"
            ? ContentStatus.Archived
            : undefined;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetContentsQuery({
    page,
    pageSize: 10,
    status: statusFilter,
  });

  const {
    data: selectedContent,
    isLoading: isContentLoading,
  } = useGetContentQuery(selectedContentId ?? "", {
    skip: !selectedContentId,
  });

  const {
    data: versions,
    isLoading: isVersionsLoading,
  } = useGetContentVersionsQuery(selectedContentId ?? "", {
    skip: !selectedContentId || !showVersions,
  });

  const [updateContent, { isLoading: isSaving }] =
    useUpdateContentMutation();

  const [deleteContent, { isLoading: isArchiving }] =
    useDeleteContentMutation();

  const [restoreContentVersion, { isLoading: isRestoring }] =
    useRestoreContentVersionMutation();

  useEffect(() => {
    if (selectedContent) {
      setEditTitle(selectedContent.title);
      setEditBody(selectedContent.body);
    }
  }, [selectedContent]);

  const contents = data?.items ?? [];

  const filteredContents = contents.filter((content) =>
    content.title.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

  const openContent = (id: string, selectedMode: "view" | "edit") => {
    setSelectedContentId(id);
    setMode(selectedMode);
    setShowVersions(false);
    setOpenMenuId(null);
    setActionError("");
  };

  const closeContent = () => {
    setSelectedContentId(null);
    setShowVersions(false);
    setActionError("");
  };

  const handleSave = async () => {
    if (!selectedContentId || !selectedContent) return;

    if (!editTitle.trim() || !editBody.trim()) {
      setActionError("Title and content body are required.");
      return;
    }

    setActionError("");

    try {
      await updateContent({
        id: selectedContentId,
        data: {
          title: editTitle.trim(),
          body: editBody.trim(),
          contentPillarId: selectedContent.contentPillarId,
          campaignId: selectedContent.campaignId,
          platform: selectedContent.platform,
          targetKeyword: selectedContent.targetKeyword,
          metaDescription: selectedContent.metaDescription,
          changeDescription: "Content edited from Content Library",
        },
      }).unwrap();

      setMode("view");
    } catch {
      setActionError("Unable to save your changes. Please try again.");
    }
  };

  const handleArchive = async (id: string, title: string) => {
    setOpenMenuId(null);

    if (!window.confirm(`Are you sure you want to archive "${title}"?`)) {
      return;
    }

    try {
      await deleteContent(id).unwrap();
    } catch {
      alert("Unable to archive this content. Please try again.");
    }
  };

  const handleRestore = async (versionId: string) => {
    if (!selectedContentId) return;

    setActionError("");

    try {
      await restoreContentVersion({
        id: selectedContentId,
        versionId,
      }).unwrap();

      setShowVersions(false);
      setMode("view");
    } catch {
      setActionError("Unable to restore this version. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Content Library
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize and manage all your content in one place.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={17} />
          Create content
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total content</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">
            {data?.totalCount ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Published on this page</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">
            {contents.filter(
              (item) => item.status === ContentStatus.Published
            ).length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Drafts on this page</p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">
            {contents.filter(
              (item) => item.status === ContentStatus.Draft
            ).length}
          </h2>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search content..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />

            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-black"
            >
              <option value="All">All content</option>
              <option value="Draft">Drafts</option>
              <option value="Published">Published</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading your content...
          </div>
        ) : isError ? (
          <div className="p-12 text-center">
            <p className="text-sm text-red-600">
              Unable to load your content.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-3 text-sm font-medium underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {filteredContents.length > 0 ? (
                filteredContents.map((content) => (
                  <div
                    key={content.id}
                    className="flex flex-col justify-between gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-gray-100 p-3">
                        <FileText size={19} className="text-gray-700" />
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          {content.title}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {contentTypeLabels[content.type]} ·{" "}
                          {formatDate(content.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          content.status === ContentStatus.Published
                            ? "bg-gray-100 text-gray-700"
                            : content.status === ContentStatus.Draft
                              ? "bg-amber-50 text-amber-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {contentStatusLabels[content.status]}
                      </span>

                      <div className="relative">
                        <button
                          type="button"
                          aria-label={`More options for ${content.title}`}
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === content.id ? null : content.id
                            )
                          }
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        >
                          <MoreHorizontal size={19} />
                        </button>

                        {openMenuId === content.id && (
                          <div className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                            <button
                              onClick={() => openContent(content.id, "view")}
                              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Eye size={15} />
                              View
                            </button>

                            <button
                              onClick={() => openContent(content.id, "edit")}
                              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            {content.status !== ContentStatus.Archived && (
                              <button
                                onClick={() =>
                                  handleArchive(content.id, content.title)
                                }
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                              >
                                <Archive size={15} />
                                Archive
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <p className="text-sm text-gray-500">
                    {search
                      ? "No content matches your search."
                      : "No content found."}
                  </p>
                </div>
              )}
            </div>

            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 p-5">
                <p className="text-xs text-gray-500">
                  Page {data.page} of {data.totalPages}
                  {isFetching && " · Updating..."}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={!data.hasPreviousPage}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    disabled={!data.hasNextPage}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {selectedContentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-950">
                  {showVersions
                    ? "Content version history"
                    : mode === "edit"
                      ? "Edit content"
                      : "View content"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage your content and previous versions.
                </p>
              </div>

              <button
                onClick={closeContent}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {isContentLoading ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Loading content...
                </p>
              ) : !selectedContent ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Content could not be found.
                </p>
              ) : showVersions ? (
                isVersionsLoading ? (
                  <p className="py-10 text-center text-sm text-gray-500">
                    Loading version history...
                  </p>
                ) : versions && versions.length > 0 ? (
                  <div className="space-y-3">
                    {versions.map((version) => (
                      <div
                        key={version.id}
                        className="rounded-lg border border-gray-200 p-4"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">
                              {version.title}
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              {formatDate(version.createdAt)}
                            </p>

                            {version.changeDescription && (
                              <p className="mt-2 text-xs text-gray-500">
                                {version.changeDescription}
                              </p>
                            )}
                          </div>

                          <button
                            disabled={isRestoring}
                            onClick={() => handleRestore(version.id)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                          >
                            <RotateCcw size={14} />
                            Restore
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-10 text-center text-sm text-gray-500">
                    No previous versions found.
                  </p>
                )
              ) : mode === "edit" ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-800">
                      Title
                    </label>

                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-800">
                      Content
                    </label>

                    <textarea
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      rows={14}
                      className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm leading-7 outline-none focus:border-black"
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => {
                        setMode("view");
                        setEditTitle(selectedContent.title);
                        setEditBody(selectedContent.body);
                        setActionError("");
                      }}
                      className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {isSaving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-950">
                      {selectedContent.title}
                    </h3>

                    <p className="mt-2 text-xs text-gray-500">
                      {contentTypeLabels[selectedContent.type]} ·{" "}
                      {contentStatusLabels[selectedContent.status]} ·{" "}
                      {formatDate(selectedContent.updatedAt)}
                    </p>
                  </div>

                  <div className="whitespace-pre-wrap rounded-lg bg-gray-50 p-5 text-sm leading-7 text-gray-700">
                    {selectedContent.body}
                  </div>

                  <div className="flex flex-wrap justify-between gap-3 border-t border-gray-100 pt-5">
                    <button
                      onClick={() => setShowVersions(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm hover:bg-gray-50"
                    >
                      <History size={15} />
                      Version history
                    </button>

                    <button
                      onClick={() => setMode("edit")}
                      className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      <Pencil size={15} />
                      Edit content
                    </button>
                  </div>
                </>
              )}

              {showVersions && (
                <button
                  onClick={() => setShowVersions(false)}
                  className="text-sm text-gray-600 underline"
                >
                  Back to content
                </button>
              )}

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {actionError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
