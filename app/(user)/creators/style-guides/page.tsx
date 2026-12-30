
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit,
  FileText,
  Loader2,
  Plus,
  Power,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import {
  useCreateCreatorStyleGuideMutation,
  useDeleteCreatorStyleGuideMutation,
  useGetCreatorStyleGuidesQuery,
  useUpdateCreatorStyleGuideMutation,
  useUpdateCreatorStyleGuideStatusMutation,
  type CreatorStyleGuideRequest,
  type CreatorStyleGuideResponse,
} from "@/redux/api/creatorStyleGuideApi";

import { useGetCreatorAnalysesQuery } from "@/redux/api/creatorAnalysisApi";

type FormState = {
  creatorAnalysisId: string;
  name: string;
  description: string;
  additionalInstructions: string;
};

const initialForm: FormState = {
  creatorAnalysisId: "",
  name: "",
  description: "",
  additionalInstructions: "",
};

export default function CreatorStyleGuidesPage() {
  const {
    data: styleGuides = [],
    isLoading,
    isError,
  } = useGetCreatorStyleGuidesQuery();

  const {
    data: analyses = [],
    isLoading: analysesLoading,
  } = useGetCreatorAnalysesQuery();

  const [createStyleGuide, { isLoading: isCreating }] =
    useCreateCreatorStyleGuideMutation();

  const [updateStyleGuide, { isLoading: isUpdating }] =
    useUpdateCreatorStyleGuideMutation();

  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCreatorStyleGuideStatusMutation();

  const [deleteStyleGuide, { isLoading: isDeleting }] =
    useDeleteCreatorStyleGuideMutation();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingGuide, setEditingGuide] =
    useState<CreatorStyleGuideResponse | null>(null);

  const [selectedGuide, setSelectedGuide] =
    useState<CreatorStyleGuideResponse | null>(null);

  const [form, setForm] = useState<FormState>(initialForm);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [expandedSections, setExpandedSections] = useState<string[]>([
    "tone",
    "hooks",
  ]);

  const filteredGuides = styleGuides.filter((guide) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      guide.name.toLowerCase().includes(search) ||
      guide.creatorName.toLowerCase().includes(search) ||
      (guide.description ?? "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && guide.isActive) ||
      (statusFilter === "inactive" && !guide.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeCount = styleGuides.filter(
    (guide) => guide.isActive
  ).length;

  const inactiveCount = styleGuides.length - activeCount;

  const availableAnalyses = analyses;

  const openCreateForm = () => {
    setEditingGuide(null);
    setForm(initialForm);
    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const openEditForm = (guide: CreatorStyleGuideResponse) => {
    setEditingGuide(guide);

    setForm({
      creatorAnalysisId: guide.creatorAnalysisId,
      name: guide.name,
      description: guide.description ?? "",
      additionalInstructions:
        guide.additionalInstructions ?? "",
    });

    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingGuide(null);
    setForm(initialForm);
    setErrorMessage("");
  };

  const handleFormChange = (
    field: keyof FormState,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!form.creatorAnalysisId) {
      setErrorMessage("Please select a creator analysis.");
      return;
    }

    if (!form.name.trim()) {
      setErrorMessage("Please enter a name for this style guide.");
      return;
    }

    const payload: CreatorStyleGuideRequest = {
      creatorAnalysisId: form.creatorAnalysisId,
      name: form.name.trim(),
      description: form.description.trim() || null,
      additionalInstructions:
        form.additionalInstructions.trim() || null,
    };

    try {
      if (editingGuide) {
        // Keep the original analysis linked to the guide.
        await updateStyleGuide({
          guideId: editingGuide.id,
          data: {
            ...payload,
            creatorAnalysisId: editingGuide.creatorAnalysisId,
          },
        }).unwrap();

        setSuccessMessage("Style guide updated successfully.");
      } else {
        await createStyleGuide(payload).unwrap();

        setSuccessMessage("Style guide created successfully.");
      }

      closeForm();
    } catch {
      setErrorMessage(
        editingGuide
          ? "Unable to update this style guide. Please try again."
          : "Unable to create this style guide. Please try again."
      );
    }
  };

  const handleStatusChange = async (
    guide: CreatorStyleGuideResponse
  ) => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await updateStatus({
        guideId: guide.id,
        isActive: !guide.isActive,
      }).unwrap();

      setSuccessMessage(
        guide.isActive
          ? "Style guide deactivated."
          : "Style guide activated."
      );

      if (selectedGuide?.id === guide.id) {
        setSelectedGuide({
          ...guide,
          isActive: !guide.isActive,
        });
      }
    } catch {
      setErrorMessage("Unable to update the style guide status.");
    }
  };

  const handleDelete = async (
    guide: CreatorStyleGuideResponse
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${guide.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteStyleGuide(guide.id).unwrap();

      setSuccessMessage("Style guide deleted successfully.");

      if (selectedGuide?.id === guide.id) {
        setSelectedGuide(null);
      }
    } catch {
      setErrorMessage("Unable to delete this style guide.");
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((previous) =>
      previous.includes(section)
        ? previous.filter((item) => item !== section)
        : [...previous, section]
    );
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const analysisOptions = availableAnalyses.filter(
    (analysis) =>
      !styleGuides.some(
        (guide) =>
          guide.creatorAnalysisId === analysis.id &&
          guide.id !== editingGuide?.id
      )
  );

  const analysisForSelectedGuide = selectedGuide
    ? analyses.find(
        (analysis) =>
          analysis.id === selectedGuide.creatorAnalysisId
      )
    : null;

  const renderAnalysisSection = (
    title: string,
    section: string,
    content: string,
    icon: React.ReactNode
  ) => (
    <div className="border-b border-gray-100 last:border-0">
      <button
        type="button"
        onClick={() => toggleSection(section)}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="flex items-center gap-3 font-medium text-gray-800">
          <span className="text-gray-500">{icon}</span>
          {title}
        </span>

        {expandedSections.includes(section) ? (
          <ChevronUp size={18} className="text-gray-400" />
        ) : (
          <ChevronDown size={18} className="text-gray-400" />
        )}
      </button>

      {expandedSections.includes(section) && (
        <p className="whitespace-pre-wrap pb-4 text-sm leading-7 text-gray-600">
          {content || "No information available."}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/70 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Link
              href="/creators"
              className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
            >
              <ArrowLeft size={16} />
              Back to Creators
            </Link>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-black p-3 text-white">
                <Sparkles size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                  Creator Style Guides
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Save writing techniques from creator analyses and
                  use them as inspiration for your content.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <Plus size={18} />
            Create Style Guide
          </button>
        </div>

        {/* FEEDBACK */}
        {successMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <Check size={17} />
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <X size={17} />
            {errorMessage}
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Guides</p>
              <BookOpen size={19} className="text-gray-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {styleGuides.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Active Guides</p>
              <Check size={19} className="text-green-600" />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Inactive Guides</p>
              <Power size={19} className="text-gray-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {inactiveCount}
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by guide or creator name..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-gray-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
          >
            <option value="all">All guides</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </div>

        {/* STYLE GUIDE LIST */}
        {isLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20">
            <Loader2 className="animate-spin text-gray-500" size={26} />
            <span className="ml-3 text-sm text-gray-500">
              Loading style guides...
            </span>
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm text-red-600">
              Unable to load your style guides. Please refresh the page.
            </p>
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
              <Sparkles size={24} className="text-gray-500" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-gray-900">
              {styleGuides.length === 0
                ? "No style guides yet"
                : "No matching style guides"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {styleGuides.length === 0
                ? "Analyse a creator's writing and save the techniques you want to use as inspiration for your own content."
                : "Try another search term or change the status filter."}
            </p>

            {styleGuides.length === 0 && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="rounded-xl bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Create your first guide
                </button>

                <Link
                  href="/creators/analyses"
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  View Creator Analyses
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredGuides.map((guide) => (
              <div
                key={guide.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-gray-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          guide.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {guide.isActive ? "Active" : "Inactive"}
                      </span>

                      <span className="text-xs text-gray-400">
                        Created {formatDate(guide.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-3 truncate text-lg font-semibold text-gray-900">
                      {guide.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Based on {guide.creatorName}
                    </p>
                  </div>

                  <div className="shrink-0 rounded-xl bg-gray-100 p-3">
                    <FileText size={21} className="text-gray-600" />
                  </div>
                </div>

                {guide.description && (
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-600">
                    {guide.description}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-400">Tone</p>
                    <p className="mt-1 line-clamp-2 text-sm font-medium text-gray-800">
                      {guide.tone || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-400">Hook Techniques</p>
                    <p className="mt-1 line-clamp-2 text-sm font-medium text-gray-800">
                      {guide.hookTechniques || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="text-sm font-medium text-gray-800 hover:text-black"
                  >
                    View details
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title={guide.isActive ? "Deactivate" : "Activate"}
                      disabled={isUpdatingStatus}
                      onClick={() => handleStatusChange(guide)}
                      className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 hover:text-black disabled:opacity-50"
                    >
                      <Power size={16} />
                    </button>

                    <button
                      type="button"
                      title="Edit guide"
                      onClick={() => openEditForm(guide)}
                      className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 hover:text-black"
                    >
                      <Edit size={16} />
                    </button>

                    <button
                      type="button"
                      title="Delete guide"
                      disabled={isDeleting}
                      onClick={() => handleDelete(guide)}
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

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingGuide ? "Edit Style Guide" : "Create Style Guide"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Save useful writing techniques from an analysis.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Creator Analysis
                </label>

                <select
                  value={form.creatorAnalysisId}
                  onChange={(event) =>
                    handleFormChange(
                      "creatorAnalysisId",
                      event.target.value
                    )
                  }
                  disabled={!!editingGuide || analysesLoading}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400 disabled:bg-gray-100"
                  required
                >
                  <option value="">
                    {analysesLoading
                      ? "Loading analyses..."
                      : "Select an analysis"}
                  </option>

                  {analysisOptions.map((analysis) => (
                    <option key={analysis.id} value={analysis.id}>
                      {analysis.creatorName}
                      {analysis.name ? ` - ${analysis.name}` : ""}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-gray-400">
                  Each analysis can be used to create one style guide.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Guide Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    handleFormChange("name", event.target.value)
                  }
                  maxLength={150}
                  placeholder="e.g. Educational Storytelling Style"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange("description", event.target.value)
                  }
                  rows={3}
                  maxLength={500}
                  placeholder="What makes this writing approach useful?"
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Additional Instructions
                </label>

                <textarea
                  value={form.additionalInstructions}
                  onChange={(event) =>
                    handleFormChange(
                      "additionalInstructions",
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Optional guidance for applying these techniques to your content..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />
              </div>

              {errorMessage && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {(isCreating || isUpdating) && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {editingGuide ? "Save Changes" : "Create Guide"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STYLE GUIDE DETAILS */}
      {selectedGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-start justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      selectedGuide.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {selectedGuide.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {selectedGuide.name}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Based on {selectedGuide.creatorName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {selectedGuide.description && (
                <p className="text-sm leading-7 text-gray-600">
                  {selectedGuide.description}
                </p>
              )}

              <div className="rounded-xl border border-gray-200 p-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Writing Characteristics
                </h3>

                {renderAnalysisSection(
                  "Tone",
                  "tone",
                  selectedGuide.tone,
                  <Sparkles size={17} />
                )}

                {renderAnalysisSection(
                  "Hook Techniques",
                  "hooks",
                  selectedGuide.hookTechniques,
                  <BookOpen size={17} />
                )}

                {renderAnalysisSection(
                  "Sentence Structure",
                  "sentences",
                  selectedGuide.sentenceStructure,
                  <FileText size={17} />
                )}

                {renderAnalysisSection(
                  "Storytelling Approach",
                  "storytelling",
                  selectedGuide.storytellingApproach,
                  <BookOpen size={17} />
                )}

                {renderAnalysisSection(
                  "Vocabulary Style",
                  "vocabulary",
                  selectedGuide.vocabularyStyle,
                  <FileText size={17} />
                )}

                {renderAnalysisSection(
                  "Content Structure",
                  "structure",
                  selectedGuide.contentStructure,
                  <FileText size={17} />
                )}

                {renderAnalysisSection(
                  "Engagement Techniques",
                  "engagement",
                  selectedGuide.engagementTechniques,
                  <Sparkles size={17} />
                )}
              </div>

              {selectedGuide.additionalInstructions && (
                <div className="rounded-xl bg-gray-50 p-5">
                  <h3 className="font-semibold text-gray-900">
                    Additional Instructions
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                    {selectedGuide.additionalInstructions}
                  </p>
                </div>
              )}

              {analysisForSelectedGuide && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock size={14} />
                  Analysis created{" "}
                  {formatDate(analysisForSelectedGuide.createdAt)}
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedGuide)}
                  disabled={isUpdatingStatus}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  {selectedGuide.isActive ? "Deactivate" : "Activate"}
                </button>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      openEditForm(selectedGuide);
                      setSelectedGuide(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    <Edit size={16} />
                    Edit Guide
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedGuide)}
                    disabled={isDeleting}
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
