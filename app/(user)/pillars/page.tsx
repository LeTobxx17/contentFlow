
"use client";

import { useState } from "react";
import {
  Layers3,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  FileText,
} from "lucide-react";

import {
  useGetContentPillarsQuery,
  useCreateContentPillarMutation,
  useUpdateContentPillarMutation,
  useDeleteContentPillarMutation,
} from "@/redux/api/brandApi";

import type { ContentPillarRequest } from "@/redux/api/brandApi";

export default function PillarsPage() {
  const {
    data: pillars = [],
    isLoading,
    isError,
    refetch,
  } = useGetContentPillarsQuery();

  const [createPillar, { isLoading: isCreating }] =
    useCreateContentPillarMutation();

  const [updatePillar, { isLoading: isUpdating }] =
    useUpdateContentPillarMutation();

  const [deletePillar, { isLoading: isDeleting }] =
    useDeleteContentPillarMutation();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [actionError, setActionError] = useState("");

  const activeCount = pillars.filter((p) => p.isActive).length;

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
    setShowForm(false);
    setActionError("");
  };

  const handleEdit = (pillar: (typeof pillars)[number]) => {
    setEditingId(pillar.id);
    setName(pillar.name);
    setDescription(pillar.description || "");
    setShowForm(true);
    setActionError("");
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setActionError("Please enter a pillar name.");
      return;
    }

    const payload: ContentPillarRequest = {
      name: name.trim(),
      description: description.trim() || null,
    };

    try {
      setActionError("");

      if (editingId) {
        await updatePillar({
          id: editingId,
          data: payload,
        }).unwrap();
      } else {
        await createPillar(payload).unwrap();
      }

      resetForm();
    } catch {
      setActionError(
        `Unable to ${editingId ? "update" : "create"} this content pillar. Please try again.`
      );
    }
  };

  const handleDelete = async (id: string, pillarName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${pillarName}"?`
    );

    if (!confirmed) return;

    try {
      setActionError("");
      await deletePillar(id).unwrap();
    } catch {
      setActionError("Unable to delete this content pillar.");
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
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-500">
            <Layers3 size={15} />
            Brand Management
          </div>

          <h1 className="text-2xl font-semibold text-gray-950">
            Content Pillars
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Define the main topics your brand consistently creates content around.
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Close form" : "Add pillar"}
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">Total pillars</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {pillars.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs text-gray-500">Active pillars</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950">
            {activeCount}
          </p>
        </div>
      </div>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-gray-900">
              {editingId ? "Edit content pillar" : "Create content pillar"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Give your content pillar a clear name and description.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Pillar name *
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                placeholder="e.g. Educational Content"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-700">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe the kind of content that belongs to this pillar..."
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
              />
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
                onClick={handleSubmit}
                disabled={isCreating || isUpdating}
                className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
              >
                {(isCreating || isUpdating) && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {editingId ? "Save changes" : "Create pillar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ERROR */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            We couldn't load your content pillars.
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

      {/* PILLARS */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Your pillars ({pillars.length})
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Manage the topics that guide your content strategy.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            title="Refresh pillars"
            className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={15} />
          </button>
        </div>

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

        {!isLoading && !isError && pillars.length === 0 && (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
              <Layers3 size={22} className="text-gray-600" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-gray-900">
              No content pillars yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-gray-500">
              Start by creating your first content pillar. You can use it to
              organize ideas and guide AI-generated content.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm text-white"
            >
              <Plus size={16} />
              Create first pillar
            </button>
          </div>
        )}

        {!isLoading && !isError && pillars.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-lg bg-lime-100 p-2.5">
                    <Layers3 size={19} className="text-gray-800" />
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      pillar.isActive
                        ? "bg-lime-100 text-lime-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {pillar.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-semibold text-gray-900">
                  {pillar.name}
                </h3>

                <p className="mt-2 min-h-10 text-xs leading-5 text-gray-500">
                  {pillar.description || "No description provided."}
                </p>

                <div className="mt-4 flex items-center gap-2 text-[11px] text-gray-400">
                  <FileText size={13} />
                  Created {formatDate(pillar.createdAt)}
                </div>

                <div className="mt-auto flex gap-2 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => handleEdit(pillar)}
                    disabled={isUpdating || isDeleting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(pillar.id, pillar.name)}
                    disabled={isDeleting || isUpdating}
                    title="Delete pillar"
                    className="rounded-lg border border-gray-200 px-3 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
