
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Lightbulb,
  Plus,
  Sparkles,
  Loader2,
  Trash2,
  CheckCircle2,
  Circle,
  RefreshCw,
  X,
  Layers3,
  Pencil,
  ArrowUpRight,
} from "lucide-react";

import {
  useGetIdeasQuery,
  useCreateIdeaMutation,
  useUpdateIdeaMutation,
  useUpdateIdeaStatusMutation,
  useDeleteIdeaMutation,
} from "@/redux/api/ideaApi";

import { useGetContentPillarsQuery } from "@/redux/api/brandApi";

import type { IdeaRequest } from "@/redux/api/ideaApi";

export default function IdeasPage() {
  const {
    data: ideas = [],
    isLoading,
    isError,
    refetch,
  } = useGetIdeasQuery();

  const {
    data: pillars = [],
    isLoading: pillarsLoading,
  } = useGetContentPillarsQuery();

  const [createIdea, { isLoading: isCreating }] =
    useCreateIdeaMutation();

  const [updateIdea, { isLoading: isEditing }] =
    useUpdateIdeaMutation();

  const [updateIdeaStatus, { isLoading: isUpdating }] =
    useUpdateIdeaStatusMutation();

  const [deleteIdea, { isLoading: isDeleting }] =
    useDeleteIdeaMutation();

  const [newIdea, setNewIdea] = useState("");
  const [description, setDescription] = useState("");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [contentPillarId, setContentPillarId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<
    "all" | "unused" | "used"
  >("all");

  const [selectedPillar, setSelectedPillar] = useState("all");
  const [actionError, setActionError] = useState("");

  const activePillars = pillars.filter((pillar) => pillar.isActive);

  const filteredIdeas = ideas.filter((idea) => {
    const matchesStatus =
      activeFilter === "all" ||
      (activeFilter === "unused" && !idea.isUsed) ||
      (activeFilter === "used" && idea.isUsed);

    const matchesPillar =
      selectedPillar === "all" ||
      idea.contentPillarId === selectedPillar;

    return matchesStatus && matchesPillar;
  });

  const resetForm = () => {
    setNewIdea("");
    setDescription("");
    setSource("");
    setNotes("");
    setContentPillarId("");
    setEditingId(null);
    setShowForm(false);
    setActionError("");
  };

  const handleEditIdea = (idea: (typeof ideas)[number]) => {
    setEditingId(idea.id);
    setNewIdea(idea.title);
    setDescription(idea.description);
    setSource(idea.source || "");
    setNotes(idea.notes || "");
    setContentPillarId(idea.contentPillarId || "");
    setShowForm(true);
    setActionError("");
  };

  const handleCreateIdea = async () => {
    if (!newIdea.trim() || !description.trim()) {
      setActionError("Please enter an idea title and description.");
      return;
    }

    const payload: IdeaRequest = {
      title: newIdea.trim(),
      description: description.trim(),
      source: source.trim() || null,
      notes: notes.trim() || null,
      contentPillarId: contentPillarId || null,
    };

    try {
      setActionError("");

      if (editingId) {
        await updateIdea({
          id: editingId,
          data: payload,
        }).unwrap();
      } else {
        await createIdea(payload).unwrap();
      }

      resetForm();
    } catch {
      setActionError(
        editingId
          ? "Unable to update this idea. Please try again."
          : "Unable to create this idea. Please try again."
      );
    }
  };

  const handleToggleStatus = async (
    id: string,
    isUsed: boolean
  ) => {
    try {
      setActionError("");

      await updateIdeaStatus({
        id,
        data: { isUsed: !isUsed },
      }).unwrap();
    } catch {
      setActionError("Unable to update the idea status.");
    }
  };

  const handleDeleteIdea = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this idea?"
    );

    if (!confirmed) return;

    try {
      setActionError("");
      await deleteIdea(id).unwrap();
    } catch {
      setActionError("Unable to delete this idea.");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-950">
            Content Ideas
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Collect, organize, and turn your ideas into quality content.
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
              setActionError("");
            }
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Close form" : "Add new idea"}
        </button>
      </div>

      {/* CREATE / EDIT IDEA */}
      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-gray-900">
              {editingId ? "Edit idea" : "Add a new idea"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Describe your idea and organize it under a content pillar.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Idea title *
              </label>

              <input
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
                maxLength={200}
                placeholder="Write your content idea..."
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Description *
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={5000}
                rows={3}
                placeholder="Describe what this content idea is about..."
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Content pillar
              </label>

              <select
                value={contentPillarId}
                onChange={(e) => setContentPillarId(e.target.value)}
                disabled={pillarsLoading}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black disabled:opacity-60"
              >
                <option value="">No content pillar</option>

                {activePillars.map((pillar) => (
                  <option key={pillar.id} value={pillar.id}>
                    {pillar.name}
                  </option>
                ))}
              </select>

              {!pillarsLoading && activePillars.length === 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  No active pillars available. Create one from the Content Pillars page.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">
                  Source
                </label>

                <input
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  maxLength={200}
                  placeholder="e.g. Customer feedback"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-700">
                  Notes
                </label>

                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={2000}
                  placeholder="Additional notes..."
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>
            </div>

            {actionError && (
              <p className="text-sm text-red-600">{actionError}</p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={resetForm}
                className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleCreateIdea}
                disabled={isCreating || isEditing}
                className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
              >
                {(isCreating || isEditing) && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {editingId ? "Save changes" : "Create idea"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">Total ideas</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {ideas.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">Unused ideas</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {ideas.filter((idea) => !idea.isUsed).length}
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-4 sm:col-span-1">
          <p className="text-xs text-gray-500">Used ideas</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {ideas.filter((idea) => idea.isUsed).length}
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">
            Your ideas ({filteredIdeas.length})
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Organize your content inspiration.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={selectedPillar}
            onChange={(e) => setSelectedPillar(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-black"
          >
            <option value="all">All content pillars</option>

            {pillars.map((pillar) => (
              <option key={pillar.id} value={pillar.id}>
                {pillar.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "unused", "used"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2.5 text-xs font-medium capitalize ${
                  activeFilter === filter
                    ? "bg-black text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {filter}
              </button>
            ))}

            <button
              onClick={() => refetch()}
              className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
              title="Refresh ideas"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ERRORS */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            We couldn't load your ideas.
          </p>

          <button
            onClick={() => refetch()}
            className="mt-3 text-sm text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {actionError && !showForm && (
        <p className="text-sm text-red-600">{actionError}</p>
      )}

      {/* LOADING */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
            />
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && !isError && filteredIdeas.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
            <Lightbulb size={22} className="text-gray-600" />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-gray-900">
            {ideas.length === 0 ? "No ideas yet" : "No matching ideas"}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-gray-500">
            {ideas.length === 0
              ? "Start collecting your content ideas by adding your first one."
              : "Try changing your filters to find other ideas."}
          </p>

          {ideas.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm text-white"
            >
              <Plus size={16} />
              Add your first idea
            </button>
          )}
        </div>
      )}

      {/* IDEAS GRID */}
      {!isLoading && !isError && filteredIdeas.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredIdeas.map((idea) => (
            <div
              key={idea.id}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="rounded-lg bg-gray-100 p-2">
                  <Lightbulb size={19} className="text-gray-700" />
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    idea.isUsed
                      ? "bg-gray-100 text-gray-600"
                      : "bg-lime-100 text-lime-800"
                  }`}
                >
                  {idea.isUsed ? "Used" : "New"}
                </span>
              </div>

              <h3 className="text-sm font-semibold leading-6 text-gray-900">
                {idea.title}
              </h3>

              <p className="mt-2 line-clamp-3 text-xs leading-5 text-gray-500">
                {idea.description}
              </p>

              <div className="mt-4 space-y-2">
                {idea.contentPillarName && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Layers3 size={14} />
                    {idea.contentPillarName}
                  </div>
                )}

                {idea.source && (
                  <p className="text-xs text-gray-500">
                    Source: {idea.source}
                  </p>
                )}

                <p className="text-[11px] text-gray-400">
                  Added {formatDate(idea.createdAt)}
                </p>
              </div>

              <div className="mt-auto space-y-2 pt-5">
                <Link
                  href={{
                    pathname: "/create",
                    query: {
                      title: idea.title,
                      prompt: idea.description,
                      contentPillarId: idea.contentPillarId || "",
                      ideaId: idea.id,
                    },
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-2.5 text-xs font-medium text-white transition hover:bg-gray-800"
                >
                  <Sparkles size={15} />
                  Create content
                  <ArrowUpRight size={14} />
                </Link>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditIdea(idea)}
                    disabled={isEditing || isDeleting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleToggleStatus(idea.id, idea.isUsed)
                    }
                    disabled={isUpdating}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {idea.isUsed ? (
                      <Circle size={15} />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    {idea.isUsed ? "Mark unused" : "Mark used"}
                  </button>

                  <button
                    onClick={() => handleDeleteIdea(idea.id)}
                    disabled={isDeleting}
                    title="Delete idea"
                    className="rounded-lg border border-gray-200 px-3 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI GENERATOR */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2">
            <Sparkles size={20} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              AI Idea Generator
            </h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Generate fresh content ideas based on your brand, audience,
              and content pillars.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-gray-400">
          AI idea generation is not yet available in your backend endpoints.
        </p>
      </div>
    </div>
  );
}
