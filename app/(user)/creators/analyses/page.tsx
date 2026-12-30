
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";

import { useGetCreatorsQuery } from "@/redux/api/creatorApi";

import {
  useGetCreatorContentSamplesQuery,
  CreatorContentSampleResponse,
} from "@/redux/api/creatorContentSampleApi";

import {
  CreatorAnalysisResponse,
  useGetCreatorAnalysesQuery,
  useAnalyzeCreatorMutation,
  useDeleteCreatorAnalysisMutation,
} from "@/redux/api/creatorAnalysisApi";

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

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface AnalysisSectionProps {
  title: string;
  content: string;
}

function AnalysisSection({ title, content }: AnalysisSectionProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
        {content || "No information available."}
      </p>
    </div>
  );
}

export default function CreatorAnalysisPage() {
  const {
    data: creators = [],
    isLoading: creatorsLoading,
  } = useGetCreatorsQuery({});

  const {
    data: analyses = [],
    isLoading: analysesLoading,
    error: analysesError,
  } = useGetCreatorAnalysesQuery();

  const [selectedCreatorId, setSelectedCreatorId] = useState("");
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [analysisName, setAnalysisName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedAnalysis, setSelectedAnalysis] =
    useState<CreatorAnalysisResponse | null>(null);

  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data: samples = [],
    isLoading: samplesLoading,
    error: samplesError,
  } = useGetCreatorContentSamplesQuery(selectedCreatorId, {
    skip: !selectedCreatorId,
  });

  const [analyzeCreator, { isLoading: isAnalyzing }] =
    useAnalyzeCreatorMutation();

  const [deleteAnalysis, { isLoading: isDeleting }] =
    useDeleteCreatorAnalysisMutation();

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

  const creatorAnalyses = analyses.filter(
    (analysis) => analysis.creatorId === selectedCreatorId
  );

  const toggleSample = (sampleId: string) => {
    setSelectedSampleIds((current) =>
      current.includes(sampleId)
        ? current.filter((id) => id !== sampleId)
        : [...current, sampleId]
    );
  };

  const handleCreatorChange = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setSelectedSampleIds([]);
    setSelectedAnalysis(null);
    setAnalysisName("");
    setPageError("");
    setSuccessMessage("");
    setSearchTerm("");
  };

  const handleAnalyze = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setPageError("");
    setSuccessMessage("");
    setSelectedAnalysis(null);

    if (!selectedCreatorId) {
      setPageError("Please select a creator.");
      return;
    }

    if (selectedSampleIds.length === 0) {
      setPageError("Select at least one content sample.");
      return;
    }

    if (selectedSampleIds.length > 20) {
      setPageError("You can analyse a maximum of 20 samples at a time.");
      return;
    }

    try {
      const result = await analyzeCreator({
        creatorId: selectedCreatorId,
        name: analysisName.trim() || null,
        sampleIds: selectedSampleIds,
      }).unwrap();

      setSelectedAnalysis(result);
      setSelectedSampleIds([]);
      setAnalysisName("");

      setSuccessMessage("Creator writing analysis completed successfully.");
    } catch (error) {
      setPageError(getErrorMessage(error));
    }
  };

  const handleDeleteAnalysis = async (analysis: CreatorAnalysisResponse) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?"
    );

    if (!confirmed) return;

    setPageError("");
    setSuccessMessage("");

    try {
      await deleteAnalysis(analysis.id).unwrap();

      if (selectedAnalysis?.id === analysis.id) {
        setSelectedAnalysis(null);
      }

      setSuccessMessage("Analysis deleted successfully.");
    } catch (error) {
      setPageError(getErrorMessage(error));
    }
  };

  const viewAnalysis = (analysis: CreatorAnalysisResponse) => {
    setSelectedAnalysis(analysis);
    setPageError("");
    setSuccessMessage("");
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

          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-gray-900 p-2 text-white">
                <Brain size={20} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                Creator Writing Analysis
              </h1>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Analyse writing patterns from saved content samples and turn
              those insights into reusable writing guides.
            </p>
          </div>
        </div>

        {/* FEEDBACK */}
        {successMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={17} />
            {successMessage}
          </div>
        )}

        {pageError && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {pageError}

            <button
              onClick={() => setPageError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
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
                You need to add a creator before analysing writing.
              </p>

              <Link
                href="/creators"
                className="mt-2 inline-block text-sm font-medium text-black underline"
              >
                Add a creator
              </Link>
            </div>
          ) : (
            <div className="max-w-md">
              <select
                value={selectedCreatorId}
                onChange={(event) =>
                  handleCreatorChange(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-gray-500"
              >
                <option value="">Select a creator</option>

                {creators.map((creator) => (
                  <option key={creator.id} value={creator.id}>
                    {creator.displayName} — {creator.platform}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ANALYSIS FORM */}
        {selectedCreatorId && (
          <form
            onSubmit={handleAnalyze}
            className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <div>
              <h2 className="font-semibold text-gray-900">
                Prepare Your Analysis
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select the content samples you want the AI to study.
              </p>
            </div>

            {/* SELECTED CREATOR */}
            {selectedCreator && (
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Analysing creator
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedCreator.displayName}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedCreator.platform}
                </p>
              </div>
            )}

            {/* ANALYSIS NAME */}
            <div>
              <label
                htmlFor="analysisName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Analysis Name
                <span className="ml-1 font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <input
                id="analysisName"
                type="text"
                maxLength={150}
                value={analysisName}
                onChange={(event) => setAnalysisName(event.target.value)}
                placeholder="e.g. LinkedIn Writing Style Analysis"
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-500"
              />
            </div>

            {/* SAMPLE SELECTION */}
            <div>
              <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Select Content Samples
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Select between 1 and 20 samples.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {selectedSampleIds.length} selected
                </span>
              </div>

              <div className="relative mb-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search content samples..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gray-500"
                />
              </div>

              {samplesLoading ? (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-12 text-sm text-gray-500">
                  <Loader2 size={18} className="animate-spin" />
                  Loading content samples...
                </div>
              ) : samplesError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  Unable to load samples for this creator.
                </div>
              ) : samples.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">
                  <FileText
                    size={32}
                    className="mx-auto mb-3 text-gray-300"
                  />

                  <p className="text-sm font-medium text-gray-900">
                    No content samples available
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Add content samples before starting an analysis.
                  </p>

                  <Link
                    href="/creators/samples"
                    className="mt-3 inline-block text-sm font-medium text-black underline"
                  >
                    Manage content samples
                  </Link>
                </div>
              ) : filteredSamples.length === 0 ? (
                <div className="rounded-lg border border-gray-200 py-10 text-center text-sm text-gray-500">
                  No samples match your search.
                </div>
              ) : (
                <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
                  {filteredSamples.map(
                    (sample: CreatorContentSampleResponse) => {
                      const checked = selectedSampleIds.includes(sample.id);

                      const limitReached =
                        selectedSampleIds.length >= 20 && !checked;

                      return (
                        <label
                          key={sample.id}
                          className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                            checked
                              ? "border-gray-900 bg-gray-50"
                              : "border-gray-200 hover:border-gray-400"
                          } ${
                            limitReached
                              ? "cursor-not-allowed opacity-50"
                              : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={limitReached}
                            onChange={() => toggleSample(sample.id)}
                            className="mt-1 h-4 w-4 accent-black"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                                {sample.platform}
                              </span>

                              {sample.publishedAt && (
                                <span className="text-xs text-gray-400">
                                  {formatDate(sample.publishedAt)}
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-sm font-semibold text-gray-900">
                              {sample.title || "Untitled Content Sample"}
                            </p>

                            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-500">
                              {sample.content.length > 250
                                ? `${sample.content.slice(0, 250)}...`
                                : sample.content}
                            </p>
                          </div>
                        </label>
                      );
                    }
                  )}
                </div>
              )}
            </div>

            {/* SUBMIT */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
              <p className="text-xs text-gray-500">
                The AI will analyse the selected samples together.
              </p>

              <button
                type="submit"
                disabled={
                  isAnalyzing ||
                  selectedSampleIds.length === 0 ||
                  selectedSampleIds.length > 20
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Analysing Writing...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Analyse Creator Writing
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* CURRENT ANALYSIS RESULT */}
        {selectedAnalysis && (
          <div className="space-y-5" id="analysis-results">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles size={19} className="text-gray-700" />

                  <h2 className="text-lg font-semibold text-gray-900">
                    Analysis Results
                  </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedAnalysis.name || "Creator Writing Analysis"} ·{" "}
                  {selectedAnalysis.creatorName}
                </p>
              </div>

              <Link
                href="/creators/style-guides"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
              >
                <Sparkles size={16} />
                Create Style Guide
              </Link>
            </div>

            {/* SUMMARY */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <Brain size={19} className="text-gray-500" />

                <h3 className="font-semibold text-gray-900">
                  Writing Style Summary
                </h3>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {selectedAnalysis.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-4 border-t border-gray-100 pt-4 text-xs text-gray-500">
                <span>
                  {selectedAnalysis.sampleCount} samples analysed
                </span>

                <span>
                  Created {formatDate(selectedAnalysis.createdAt)}
                </span>
              </div>
            </div>

            {/* ANALYSIS DETAILS */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AnalysisSection
                title="Tone"
                content={selectedAnalysis.tone}
              />

              <AnalysisSection
                title="Hook Techniques"
                content={selectedAnalysis.hookTechniques}
              />

              <AnalysisSection
                title="Sentence Structure"
                content={selectedAnalysis.sentenceStructure}
              />

              <AnalysisSection
                title="Storytelling Approach"
                content={selectedAnalysis.storytellingApproach}
              />

              <AnalysisSection
                title="Vocabulary Style"
                content={selectedAnalysis.vocabularyStyle}
              />

              <AnalysisSection
                title="Content Structure"
                content={selectedAnalysis.contentStructure}
              />

              <AnalysisSection
                title="Engagement Techniques"
                content={selectedAnalysis.engagementTechniques}
              />

              <AnalysisSection
                title="Strengths"
                content={selectedAnalysis.strengths}
              />
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="font-semibold text-gray-900">
                Recommendations
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {selectedAnalysis.recommendations}
              </p>
            </div>
          </div>
        )}

        {/* ANALYSIS HISTORY */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-gray-500" />

              <h2 className="font-semibold text-gray-900">
                Saved Analysis History
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              View previous writing analyses for your selected creator.
            </p>
          </div>

          <div className="p-5">
            {analysesLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                <Loader2 size={18} className="animate-spin" />
                Loading analysis history...
              </div>
            ) : analysesError ? (
              <p className="py-8 text-center text-sm text-red-600">
                Unable to load analysis history.
              </p>
            ) : !selectedCreatorId ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Select a creator to view analysis history.
              </p>
            ) : creatorAnalyses.length === 0 ? (
              <div className="py-10 text-center">
                <FileText
                  size={32}
                  className="mx-auto mb-3 text-gray-300"
                />

                <p className="text-sm font-medium text-gray-900">
                  No saved analyses
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Your completed analyses will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {creatorAnalyses.map((analysis) => (
                  <div
                    key={analysis.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                      selectedAnalysis?.id === analysis.id
                        ? "border-gray-900 bg-gray-50"
                        : "border-gray-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => viewAnalysis(analysis)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="font-medium text-gray-900">
                        {analysis.name || "Creator Writing Analysis"}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {analysis.sampleCount} samples ·{" "}
                        {formatDate(analysis.createdAt)}
                      </p>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                        {analysis.summary}
                      </p>

                      <span className="mt-3 inline-block text-xs font-medium text-gray-700">
                        View analysis →
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAnalysis(analysis)}
                      disabled={isDeleting}
                      title="Delete analysis"
                      className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <Sparkles size={19} className="mt-0.5 text-gray-500" />

            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Turn Analysis into a Writing Guide
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                Your analysis identifies writing patterns. A Style Guide lets
                you save and customise those patterns for future content
                generation while keeping your own brand voice and originality.
              </p>

              <Link
                href="/creators/style-guides"
                className="mt-3 inline-block text-sm font-medium text-black hover:underline"
              >
                Manage Style Guides →
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
