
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
} from "lucide-react";

import {
  useGenerateContentMutation,
  ContentType,
} from "@/redux/api/contentApi";

import { useGetContentPillarsQuery } from "@/redux/api/brandApi";
import { useUpdateIdeaStatusMutation } from "@/redux/api/ideaApi";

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

  // Idea integration
  const ideaId = searchParams.get("ideaId");

  // Template integration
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

  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedTitle, setGeneratedTitle] = useState("");
  const [contentId, setContentId] = useState<string | null>(null);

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

  const selectedContentType = contentTypes.find(
    (type) => type.name === contentType
  );

  const activePillars = pillars.filter(
    (pillar) => pillar.isActive
  );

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

        saveAsDraft: true,
      }).unwrap();

      setGeneratedContent(result.generatedContent);
      setGeneratedTitle(result.title);
      setContentId(result.contentId ?? null);

      if (result.isSaved && result.contentId) {
        setGenerationSuccess(
          "Your content has been generated and saved as a draft."
        );
      } else {
        setGenerationSuccess(
          "Your content has been generated successfully."
        );
      }

      // Mark the original idea as used only after successful saving.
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

          {/* TONE */}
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
