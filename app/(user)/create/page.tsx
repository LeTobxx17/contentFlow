
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  FileText,
  Mail,
  Megaphone,
  Share2,
  Copy,
  Check,
  Layers3,
  Loader2,
  Lightbulb,
  Globe,
  ShoppingBag,
  X,
  WandSparkles,
  BookOpen,
} from "lucide-react";

import {
  useGenerateContentMutation,
  ContentType,
} from "@/redux/api/contentApi";

import { useGetContentPillarsQuery } from "@/redux/api/brandApi";
import { useUpdateIdeaStatusMutation } from "@/redux/api/ideaApi";

import {
  useGetCreatorStyleGuidesQuery,
} from "@/redux/api/creatorStyleGuideApi";

const contentTypes = [
  {
    name: "Social Post",
    description: "Create posts for social media",
    icon: Share2,
    value: ContentType.SocialPost,
  },
  {
    name: "Blog Article",
    description: "Write informative articles",
    icon: FileText,
    value: ContentType.BlogArticle,
  },
  {
    name: "Email Copy",
    description: "Create engaging emails",
    icon: Mail,
    value: ContentType.EmailCopy,
  },
  {
    name: "Marketing Copy",
    description: "Write persuasive copy",
    icon: Megaphone,
    value: ContentType.MarketingCopy,
  },
  {
    name: "Website Copy",
    description: "Create website content",
    icon: Globe,
    value: ContentType.WebsiteCopy,
  },
  {
    name: "Product Description",
    description: "Write product descriptions",
    icon: ShoppingBag,
    value: ContentType.ProductDescription,
  },
];

function CreateContentForm() {
  const searchParams = useSearchParams();

  // IDEA INTEGRATION
  const ideaId = searchParams.get("ideaId");

  // TEMPLATE INTEGRATION
  const templateId = searchParams.get("templateId");
  const templateName = searchParams.get("title");
  const templateContentType = searchParams.get("contentType");

  const [contentType, setContentType] = useState(() => {
    return contentTypes.some(
      (type) => type.name === templateContentType
    )
      ? templateContentType!
      : "Social Post";
  });

  const [platform, setPlatform] = useState("LinkedIn");

  const [topic, setTopic] = useState(() => {
    const title = searchParams.get("title");
    const prompt = searchParams.get("prompt");

    if (title && prompt) {
      return `${title}\n\n${prompt}`;
    }

    return title || prompt || "";
  });

  const [tone, setTone] = useState("Professional");
  const [instructions, setInstructions] = useState("");

  const [contentPillarId, setContentPillarId] = useState(
    searchParams.get("contentPillarId") || ""
  );

  // CREATOR STYLE GUIDE SELECTION
  const [selectedStyleGuideIds, setSelectedStyleGuideIds] =
    useState<string[]>([]);

  // GENERATED CONTENT
  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedTitle, setGeneratedTitle] = useState("");
  const [contentId, setContentId] = useState<string | null>(null);

  const [appliedStyleGuideNames, setAppliedStyleGuideNames] =
    useState<string[]>([]);

  const [copied, setCopied] = useState(false);
  const [ideaMarkedUsed, setIdeaMarkedUsed] = useState(false);

  const [ideaStatusMessage, setIdeaStatusMessage] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [generationSuccess, setGenerationSuccess] = useState("");

  const [generateContent, { isLoading, error }] =
    useGenerateContentMutation();

  const [updateIdeaStatus, { isLoading: isUpdatingIdea }] =
    useUpdateIdeaStatusMutation();

  const {
    data: pillars = [],
    isLoading: pillarsLoading,
    isError: pillarsError,
  } = useGetContentPillarsQuery();

  // CREATOR STYLE GUIDES
  const {
    data: styleGuides = [],
    isLoading: styleGuidesLoading,
    isError: styleGuidesError,
  } = useGetCreatorStyleGuidesQuery();

  const activeStyleGuides = styleGuides.filter(
    (guide) => guide.isActive
  );

  const selectedActiveStyleGuideIds = selectedStyleGuideIds.filter(
    (id) => activeStyleGuides.some((guide) => guide.id === id)
  );

  const selectedContentType = contentTypes.find(
    (type) => type.name === contentType
  );

  const activePillars = pillars.filter(
    (pillar) => pillar.isActive
  );

  const toggleStyleGuide = (guideId: string) => {
    setSelectedStyleGuideIds((previous) => {
      if (previous.includes(guideId)) {
        return previous.filter((id) => id !== guideId);
      }

      if (previous.length >= 3) {
        setGenerationError(
          "You can select a maximum of 3 creator style guides."
        );

        return previous;
      }

      setGenerationError("");

      return [...previous, guideId];
    });
  };

  const getErrorMessage = () => {
    if (!error) return "";

    if ("data" in error) {
      const data = error.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }

      if (typeof data === "string") {
        return data;
      }
    }

    return "Something went wrong while generating your content. Please try again.";
  };

  const handleGenerate = async () => {
    if (!topic.trim() || !selectedContentType || isLoading) {
      return;
    }

    const title = topic.trim().split("\n")[0].slice(0, 100);

    const additionalInstructions = [
      `Writing tone: ${tone}.`,
      instructions.trim(),
    ]
      .filter(Boolean)
      .join("\n");

    setGenerationError("");
    setGenerationSuccess("");
    setIdeaStatusMessage("");
    setGeneratedContent("");
    setGeneratedTitle("");
    setContentId(null);
    setAppliedStyleGuideNames([]);

    try {
      const result = await generateContent({
        title,
        prompt: topic.trim(),
        type: selectedContentType.value,

        platform:
          contentType === "Social Post"
            ? platform
            : undefined,

        contentPillarId: contentPillarId || undefined,

        additionalInstructions,

        additionalKeywordIds: [],
        additionalKeywords: [],

        // SELECTED CREATOR STYLE GUIDES
        creatorStyleGuideIds: selectedActiveStyleGuideIds,

        saveAsDraft: true,
      }).unwrap();

      setGeneratedContent(result.generatedContent);
      setGeneratedTitle(result.title);
      setContentId(result.contentId ?? null);

      // GUIDES ACTUALLY APPLIED BY THE BACKEND
      setAppliedStyleGuideNames(
        result.appliedCreatorStyleGuideNames ?? []
      );

      if (result.isSaved && result.contentId) {
        setGenerationSuccess(
          "Your content has been generated and saved as a draft."
        );
      } else {
        setGenerationSuccess(
          "Your content has been generated successfully."
        );
      }

      // MARK ORIGINAL IDEA AS USED ONLY AFTER SUCCESSFUL SAVING
      if (
        ideaId &&
        result.isSaved &&
        result.contentId &&
        !ideaMarkedUsed
      ) {
        try {
          await updateIdeaStatus({
            id: ideaId,
            data: {
              isUsed: true,
            },
          }).unwrap();

          setIdeaMarkedUsed(true);

          setIdeaStatusMessage(
            "Your original idea has been marked as used."
          );
        } catch {
          setIdeaStatusMessage(
            "Your content was saved, but the idea status could not be updated. You can update it from the Ideas page."
          );
        }
      }
    } catch {
      setGenerationError(
        "Content generation failed. Please check your connection and try again."
      );

      setGeneratedContent("");
      setGeneratedTitle("");
      setContentId(null);
      setAppliedStyleGuideNames([]);
    }
  };

  const handleCopy = async () => {
    if (!generatedContent) return;

    try {
      await navigator.clipboard.writeText(generatedContent);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setGenerationError(
        "Unable to copy content. Please select the text manually."
      );
    }
  };

  const clearGeneratedContent = () => {
    setGeneratedContent("");
    setGeneratedTitle("");
    setContentId(null);
    setGenerationSuccess("");
    setGenerationError("");
    setIdeaStatusMessage("");
    setAppliedStyleGuideNames([]);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">

      {/* HEADER */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-500">
          <Sparkles size={15} />
          AI Workspace
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-gray-950">
          Create content
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Turn your ideas into quality content with AI.
        </p>

        {ideaId && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-lime-50 px-3 py-2 text-xs font-medium text-lime-800">
            <Lightbulb size={15} />
            Creating content from a saved idea
          </div>
        )}

        {templateId && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-xs font-medium text-purple-800">
            <FileText size={15} />
            Using template: {templateName || "Selected template"}
          </div>
        )}
      </div>

      {/* CONTENT TYPE */}
      <section>
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-900">
            Choose content type
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Select the format you want AI to create.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {contentTypes.map((type) => {
            const Icon = type.icon;
            const selected = contentType === type.name;

            return (
              <button
                key={type.name}
                type="button"
                onClick={() => setContentType(type.name)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-black bg-gray-50 ring-1 ring-black"
                    : "border-gray-200 bg-white hover:border-gray-400"
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <Icon size={20} className="text-gray-800" />

                  {selected && (
                    <Check size={17} className="text-gray-900" />
                  )}
                </div>

                <h3 className="text-sm font-semibold text-gray-900">
                  {type.name}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* GENERATION FORM */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="space-y-6">

          {/* PLATFORM */}
          {contentType === "Social Post" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-800">
                Social media platform
              </label>

              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
              >
                <option>LinkedIn</option>
                <option>Instagram</option>
                <option>Facebook</option>
                <option>X (Twitter)</option>
                <option>TikTok</option>
              </select>
            </div>
          )}

          {/* TOPIC */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              What do you want to write about?
            </label>

            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={7}
              placeholder="Describe your topic, idea, product or campaign..."
              className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm leading-6 outline-none focus:border-black"
            />

            {templateId && (
              <p className="mt-2 text-xs text-gray-500">
                Your selected template instructions have been added here.
                You can edit them or add your specific topic before generating.
              </p>
            )}
          </div>

          {/* CONTENT PILLAR */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-800">
              <Layers3 size={16} />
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

            {pillarsError && (
              <p className="mt-2 text-xs text-red-600">
                Unable to load content pillars. You can still generate content without one.
              </p>
            )}

            {!pillarsLoading &&
              !pillarsError &&
              activePillars.length === 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  No active content pillars available.
                </p>
              )}
          </div>

          {/* WRITING TONE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              Writing tone
            </label>

            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            >
              <option>Professional</option>
              <option>Conversational</option>
              <option>Persuasive</option>
              <option>Friendly</option>
              <option>Educational</option>
              <option>Authoritative</option>
              <option>Storytelling</option>
            </select>
          </div>

          {/* CREATOR STYLE GUIDES */}
          <div className="border-t border-gray-100 pt-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <WandSparkles size={17} />
                  Creator writing inspiration
                </label>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  Apply writing techniques from your saved creator analyses
                  while keeping your own brand voice.
                </p>
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {selectedActiveStyleGuideIds.length}/3 selected
              </span>
            </div>

            {styleGuidesLoading ? (
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                <Loader2 size={16} className="animate-spin" />
                Loading your style guides...
              </div>
            ) : styleGuidesError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                Unable to load creator style guides.
              </div>
            ) : activeStyleGuides.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-center">
                <BookOpen className="mx-auto text-gray-400" size={24} />

                <p className="mt-3 text-sm font-medium text-gray-800">
                  No active style guides available
                </p>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  Analyse a creator and save a style guide before using
                  creator writing inspiration here.
                </p>

                <a
                  href="/creators/style-guides"
                  className="mt-3 inline-flex text-xs font-semibold text-gray-800 underline underline-offset-4 hover:text-black"
                >
                  Manage style guides
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {activeStyleGuides.map((guide) => {
                  const selected = selectedStyleGuideIds.includes(
                    guide.id
                  );

                  const selectionLimitReached =
                    selectedActiveStyleGuideIds.length >= 3 &&
                    !selected;

                  return (
                    <button
                      key={guide.id}
                      type="button"
                      disabled={selectionLimitReached}
                      onClick={() => toggleStyleGuide(guide.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-black bg-gray-50 ring-1 ring-black"
                          : "border-gray-200 bg-white hover:border-gray-400"
                      } ${
                        selectionLimitReached
                          ? "cursor-not-allowed opacity-50"
                          : ""
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          selected
                            ? "border-black bg-black text-white"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {selected && <Check size={13} />}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-gray-900">
                          {guide.name}
                        </span>

                        <span className="mt-1 block text-xs text-gray-500">
                          Based on {guide.creatorName}
                        </span>

                        {guide.description && (
                          <span className="mt-2 block text-xs leading-5 text-gray-500">
                            {guide.description}
                          </span>
                        )}

                        <span className="mt-3 block text-xs text-gray-600">
                          <span className="font-medium">Tone:</span>{" "}
                          {guide.tone}
                        </span>
                      </span>

                      {selected && (
                        <span className="shrink-0 rounded-full bg-black px-2 py-1 text-[10px] font-medium text-white">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })}

                <p className="text-xs text-gray-400">
                  Select up to 3 guides. Your brand voice and content
                  instructions remain the priority. The AI uses these
                  guides for inspiration, not imitation.
                </p>

                <a
                  href="/creators/style-guides"
                  className="inline-flex text-xs font-medium text-gray-700 underline underline-offset-4 hover:text-black"
                >
                  Manage your style guides
                </a>
              </div>
            )}
          </div>

          {/* ADDITIONAL INSTRUCTIONS */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-800">
              Additional instructions

              <span className="ml-2 font-normal text-gray-400">
                Optional
              </span>
            </label>

            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="Add keywords, preferred structure, audience or other requirements..."
              className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          {/* ERRORS */}
          {(generationError || error) && (
            <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <span>{generationError || getErrorMessage()}</span>

              <button
                type="button"
                onClick={() => setGenerationError("")}
                className="shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* GENERATE BUTTON */}
          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="button"
              disabled={!topic.trim() || isLoading}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Sparkles size={16} />
              )}

              {isLoading ? "Generating..." : "Generate content"}
            </button>
          </div>
        </div>
      </section>

      {/* GENERATED CONTENT */}
      {generatedContent && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-950">
                Generated content
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {contentId
                  ? "Your content has been saved as a draft."
                  : "Your generated content is ready."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={clearGeneratedContent}
                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
                title="Clear generated content"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {generationSuccess && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-700">
              {generationSuccess}
            </div>
          )}

          {/* APPLIED CREATOR STYLE GUIDES */}
          {appliedStyleGuideNames.length > 0 && (
            <div className="mb-5 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <WandSparkles size={16} />
                Writing inspiration applied
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {appliedStyleGuideNames.map((name, index) => (
                  <span
                    key={`${name}-${index}`}
                    className="rounded-full border border-purple-100 bg-white px-3 py-1.5 text-xs font-medium text-purple-800"
                  >
                    {name}
                  </span>
                ))}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                These guides provided writing inspiration for this content.
              </p>
            </div>
          )}

          <h3 className="mb-4 text-base font-semibold text-gray-900">
            {generatedTitle}
          </h3>

          <div className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
            {generatedContent}
          </div>

          {ideaStatusMessage && (
            <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600">
              {ideaStatusMessage}
            </div>
          )}

          {isUpdatingIdea && (
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              <Loader2 size={14} className="animate-spin" />
              Updating original idea...
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function CreateContentPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-gray-100" />
          <div className="h-40 rounded-xl bg-gray-100" />
          <div className="h-64 rounded-xl bg-gray-100" />
        </div>
      }
    >
      <CreateContentForm />
    </Suspense>
  );
}
