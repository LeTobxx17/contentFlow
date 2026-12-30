
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Loader2,
  Calendar,
  User,
} from "lucide-react";

import {
  useGetCreatorsQuery,
} from "@/redux/api/creatorApi";

import {
  CreatorContentSampleRequest,
  CreatorContentSampleResponse,
  useGetCreatorContentSamplesQuery,
  useCreateCreatorContentSampleMutation,
  useUpdateCreatorContentSampleMutation,
  useDeleteCreatorContentSampleMutation,
} from "@/redux/api/creatorContentSampleApi";

const initialForm: CreatorContentSampleRequest = {
  creatorId: "",
  content: "",
  title: "",
  platform: "",
  sourceUrl: "",
  publishedAt: "",
};

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

export default function CreatorSamplesPage() {
  const { data: creators = [], isLoading: creatorsLoading } =
    useGetCreatorsQuery({});

  const [selectedCreatorId, setSelectedCreatorId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSample, setEditingSample] =
    useState<CreatorContentSampleResponse | null>(null);

  const [form, setForm] =
    useState<CreatorContentSampleRequest>(initialForm);

  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data: samples = [],
    isLoading: samplesLoading,
    isFetching,
    error: samplesError,
  } = useGetCreatorContentSamplesQuery(selectedCreatorId, {
    skip: !selectedCreatorId,
  });

  const [createSample, { isLoading: isCreating }] =
    useCreateCreatorContentSampleMutation();

  const [updateSample, { isLoading: isUpdating }] =
    useUpdateCreatorContentSampleMutation();

  const [deleteSample, { isLoading: isDeleting }] =
    useDeleteCreatorContentSampleMutation();

  const selectedCreator = creators.find(
    (creator) => creator.id === selectedCreatorId
  );

  useEffect(() => {
    if (!selectedCreatorId && creators.length > 0) {
      setSelectedCreatorId(creators[0].id);
    }
  }, [creators, selectedCreatorId]);

  const filteredSamples = samples.filter((sample) => {
    const search = searchTerm.toLowerCase();

    return (
      (sample.title ?? "").toLowerCase().includes(search) ||
      sample.content.toLowerCase().includes(search) ||
      sample.platform.toLowerCase().includes(search)
    );
  });

  const openCreateForm = () => {
    setEditingSample(null);
    setForm({
      ...initialForm,
      creatorId: selectedCreatorId,
      platform: selectedCreator?.platform ?? "",
    });
    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const openEditForm = (sample: CreatorContentSampleResponse) => {
    setEditingSample(sample);

    setForm({
      creatorId: sample.creatorId,
      title: sample.title ?? "",
      content: sample.content,
      platform: sample.platform,
      sourceUrl: sample.sourceUrl ?? "",
      publishedAt: sample.publishedAt
        ? sample.publishedAt.slice(0, 10)
        : "",
    });

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSample(null);
    setForm(initialForm);
    setFormError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (!form.creatorId) {
      setFormError("Please select a creator.");
      return;
    }

    if (!form.content.trim()) {
      setFormError("Please enter the content sample.");
      return;
    }

    if (!form.platform.trim()) {
      setFormError("Please enter the content platform.");
      return;
    }

    const payload: CreatorContentSampleRequest = {
      creatorId: form.creatorId,
      content: form.content.trim(),
      title: form.title?.trim() || null,
      platform: form.platform.trim(),
      sourceUrl: form.sourceUrl?.trim() || null,
      publishedAt: form.publishedAt
        ? new Date(`${form.publishedAt}T00:00:00`).toISOString()
        : null,
    };

    try {
      if (editingSample) {
        await updateSample({
          sampleId: editingSample.id,
          data: payload,
        }).unwrap();

        setSuccessMessage("Content sample updated successfully.");
      } else {
        await createSample(payload).unwrap();

        setSuccessMessage("Content sample added successfully.");
      }

      closeForm();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const handleDelete = async (sample: CreatorContentSampleResponse) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this content sample?"
    );

    if (!confirmed) return;

    setSuccessMessage("");
    setFormError("");

    try {
      await deleteSample({
        sampleId: sample.id,
        creatorId: sample.creatorId,
      }).unwrap();

      setSuccessMessage("Content sample deleted successfully.");
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div>
          <Link
            href="/creators"
            className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to Creator Intelligence
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                Creator Content Samples
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Collect and manage writing samples to understand a creator&apos;s
                content style.
              </p>
            </div>

            <button
              onClick={openCreateForm}
              disabled={!selectedCreatorId}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
              Add Sample
            </button>
          </div>
        </div>

        {/* FEEDBACK */}
        {successMessage && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {formError && !showForm && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        {/* CREATOR SELECTION */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <User size={18} className="text-gray-500" />

            <h2 className="text-sm font-semibold text-gray-900">
              Select Creator
            </h2>
          </div>

          {creatorsLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 size={16} className="animate-spin" />
              Loading creators...
            </div>
          ) : creators.length === 0 ? (
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-600">
                You have not added any creators yet.
              </p>

              <Link
                href="/creators"
                className="mt-2 inline-block text-sm font-medium text-black underline"
              >
                Add your first creator
              </Link>
            </div>
          ) : (
            <div className="max-w-md">
              <select
                value={selectedCreatorId}
                onChange={(event) => {
                  setSelectedCreatorId(event.target.value);
                  setSuccessMessage("");
                  setFormError("");
                  closeForm();
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-500"
              >
                {creators.map((creator) => (
                  <option key={creator.id} value={creator.id}>
                    {creator.displayName} — {creator.platform}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* CREATOR SUMMARY */}
        {selectedCreator && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Selected Creator</p>

              <p className="mt-2 text-lg font-semibold text-gray-900">
                {selectedCreator.displayName}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {selectedCreator.platform}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Total Samples</p>

              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {samples.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Latest Sample</p>

              <p className="mt-2 text-lg font-semibold text-gray-900">
                {samples.length > 0
                  ? formatDate(
                      samples.reduce((latest, sample) =>
                        new Date(sample.createdAt) >
                        new Date(latest.createdAt)
                          ? sample
                          : latest
                      ).createdAt
                    )
                  : "No samples yet"}
              </p>
            </div>
          </div>
        )}

        {/* SAMPLE FORM */}
        {showForm && (
          <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingSample ? "Edit Content Sample" : "Add Content Sample"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter a piece of the creator&apos;s published content.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Creator
                  </label>

                  <select
                    value={form.creatorId}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        creatorId: event.target.value,
                      })
                    }
                    disabled={!!editingSample}
                    required
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                  >
                    <option value="">Select creator</option>

                    {creators.map((creator) => (
                      <option key={creator.id} value={creator.id}>
                        {creator.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Platform
                  </label>

                  <input
                    type="text"
                    value={form.platform}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        platform: event.target.value,
                      })
                    }
                    placeholder="e.g. LinkedIn, Instagram, X"
                    required
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Content Title
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <input
                  type="text"
                  value={form.title ?? ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  placeholder="Give this sample a title"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Content Sample
                </label>

                <textarea
                  value={form.content}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      content: event.target.value,
                    })
                  }
                  placeholder="Paste the creator's content here..."
                  required
                  rows={9}
                  className="w-full resize-y rounded-lg border border-gray-200 px-3 py-3 text-sm leading-6 outline-none focus:border-gray-500"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Paste the original text manually. Avoid adding several
                  unrelated posts into one sample.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Original Content URL
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    type="url"
                    value={form.sourceUrl ?? ""}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        sourceUrl: event.target.value,
                      })
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Publication Date
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    type="date"
                    value={form.publishedAt ?? ""}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        publishedAt: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
                >
                  {(isCreating || isUpdating) && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {editingSample ? "Save Changes" : "Add Sample"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SAMPLE LIST */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">
                Saved Content Samples
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Writing samples collected for this creator.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search samples..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gray-500"
              />
            </div>
          </div>

          <div className="p-5">
            {!selectedCreatorId ? (
              <div className="py-12 text-center">
                <User className="mx-auto mb-3 text-gray-300" size={32} />

                <p className="text-sm text-gray-500">
                  Select a creator to view content samples.
                </p>
              </div>
            ) : samplesLoading || (isFetching && samples.length === 0) ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                <Loader2 size={18} className="animate-spin" />
                Loading content samples...
              </div>
            ) : samplesError ? (
              <div className="py-10 text-center">
                <p className="text-sm text-red-600">
                  Unable to load content samples.
                </p>
              </div>
            ) : filteredSamples.length === 0 ? (
              <div className="py-12 text-center">
                <FileText
                  size={36}
                  className="mx-auto mb-3 text-gray-300"
                />

                <h3 className="font-medium text-gray-900">
                  {searchTerm
                    ? "No matching samples found"
                    : "No content samples yet"}
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                  {searchTerm
                    ? "Try another search term."
                    : "Add this creator's published content to build a collection of writing samples."}
                </p>

                {!searchTerm && (
                  <button
                    onClick={openCreateForm}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    <Plus size={16} />
                    Add First Sample
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSamples.map((sample) => (
                  <div
                    key={sample.id}
                    className="rounded-xl border border-gray-200 p-4 transition hover:border-gray-300 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                            {sample.platform}
                          </span>

                          {sample.publishedAt && (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <Calendar size={13} />
                              {formatDate(sample.publishedAt)}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 font-semibold text-gray-900">
                          {sample.title || "Untitled Content Sample"}
                        </h3>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                          {sample.content.length > 500
                            ? `${sample.content.slice(0, 500)}...`
                            : sample.content}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-400">
                          <span>
                            Added {formatDate(sample.createdAt)}
                          </span>

                          {sample.sourceUrl && (
                            <a
                              href={sample.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-gray-600 hover:text-black"
                            >
                              View Original
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          onClick={() => openEditForm(sample)}
                          title="Edit sample"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(sample)}
                          disabled={isDeleting}
                          title="Delete sample"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FOOTER NOTE */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <FileText size={19} className="mt-0.5 text-gray-500" />

            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                What happens next?
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                Once you have collected enough samples, you can analyse the
                creator&apos;s writing patterns. ContentFlow will use the
                resulting analysis to help you create reusable writing style
                guides.
              </p>

              <Link
                href="/creators/analyses"
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-black hover:underline"
              >
                Go to Creator Analysis
                <ArrowLeft size={14} className="rotate-180" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
