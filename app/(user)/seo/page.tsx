
"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Target,
  Plus,
  Pencil,
  Trash2,
  Search,
  FileText,
  Save,
  Loader2,
  X,
  Globe,
  ArrowUpRight,
} from "lucide-react";

import {
  useGetSEOKeywordsQuery,
  useCreateSEOKeywordMutation,
  useUpdateSEOKeywordMutation,
  useDeleteSEOKeywordMutation,
  useGetArticleSEOQuery,
  useCreateArticleSEOMutation,
  useUpdateArticleSEOMutation,
  SEOKeywordRequest,
} from "@/redux/api/seoApi";

import {
  useGetContentsQuery,
  ContentType,
} from "@/redux/api/contentApi";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#B8D94B] focus:ring-2 focus:ring-[#B8D94B]/20";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500";

const initialKeywordForm = {
  keyword: "",
  searchIntent: "",
  country: "",
  language: "",
  searchVolume: "",
  keywordDifficulty: "",
  costPerClick: "",
};

const initialMetadataForm = {
  primaryKeywordId: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  focusKeyword: "",
};

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error
  ) {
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

export default function SEOPage() {
  const [activeTab, setActiveTab] = useState<"keywords" | "articles">(
    "keywords"
  );

  // ======================================
  // KEYWORD STATE
  // ======================================

  const [keywordForm, setKeywordForm] = useState(initialKeywordForm);
  const [editingKeywordId, setEditingKeywordId] = useState<string | null>(
    null
  );
  const [keywordError, setKeywordError] = useState("");
  const [keywordSuccess, setKeywordSuccess] = useState("");
  const [keywordSearch, setKeywordSearch] = useState("");

  // ======================================
  // ARTICLE SEO STATE
  // ======================================

  const [selectedArticleId, setSelectedArticleId] = useState("");
  const [metadataForm, setMetadataForm] = useState(initialMetadataForm);
  const [metadataError, setMetadataError] = useState("");
  const [metadataSuccess, setMetadataSuccess] = useState("");

  // ======================================
  // API QUERIES
  // ======================================

  const {
    data: keywords = [],
    isLoading: keywordsLoading,
    isError: keywordsError,
    refetch: refetchKeywords,
  } = useGetSEOKeywordsQuery();

  const {
    data: articlesData,
    isLoading: articlesLoading,
    isError: articlesError,
  } = useGetContentsQuery({
    page: 1,
    pageSize: 100,
    type: ContentType.BlogArticle,
  });

  const articles = articlesData?.items ?? [];

  const {
    currentData: articleMetadata,
    isLoading: metadataLoading,
    isError: metadataQueryError,
  } = useGetArticleSEOQuery(selectedArticleId, {
    skip: !selectedArticleId,
  });

  // ======================================
  // API MUTATIONS
  // ======================================

  const [createKeyword, createKeywordState] =
    useCreateSEOKeywordMutation();

  const [updateKeyword, updateKeywordState] =
    useUpdateSEOKeywordMutation();

  const [deleteKeyword] = useDeleteSEOKeywordMutation();

  const [createArticleSEO, createArticleSEOState] =
    useCreateArticleSEOMutation();

  const [updateArticleSEO, updateArticleSEOState] =
    useUpdateArticleSEOMutation();

  const savingKeyword =
    createKeywordState.isLoading || updateKeywordState.isLoading;

  const savingMetadata =
    createArticleSEOState.isLoading || updateArticleSEOState.isLoading;

  // ======================================
  // SELECT FIRST ARTICLE
  // ======================================

  useEffect(() => {
    if (!selectedArticleId && articles.length > 0) {
      setSelectedArticleId(articles[0].id);
    }
  }, [articles, selectedArticleId]);

  // ======================================
  // LOAD ARTICLE METADATA
  // ======================================

  useEffect(() => {
    if (articleMetadata) {
      setMetadataForm({
        primaryKeywordId: articleMetadata.primaryKeywordId ?? "",
        slug: articleMetadata.slug ?? "",
        metaTitle: articleMetadata.metaTitle ?? "",
        metaDescription: articleMetadata.metaDescription ?? "",
        canonicalUrl: articleMetadata.canonicalUrl ?? "",
        focusKeyword: articleMetadata.focusKeyword ?? "",
      });
    } else if (!metadataLoading) {
      setMetadataForm(initialMetadataForm);
    }

    setMetadataError("");
    setMetadataSuccess("");
  }, [articleMetadata, metadataLoading, selectedArticleId]);

  // ======================================
  // KEYWORD HANDLERS
  // ======================================

  const handleKeywordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setKeywordError("");
    setKeywordSuccess("");

    if (!keywordForm.keyword.trim()) {
      setKeywordError("Please enter a keyword.");
      return;
    }

    const request: SEOKeywordRequest = {
      keyword: keywordForm.keyword.trim(),
      searchIntent: keywordForm.searchIntent || null,
      country: keywordForm.country || null,
      language: keywordForm.language || null,
      searchVolume: keywordForm.searchVolume
        ? Number(keywordForm.searchVolume)
        : null,
      keywordDifficulty: keywordForm.keywordDifficulty
        ? Number(keywordForm.keywordDifficulty)
        : null,
      costPerClick: keywordForm.costPerClick
        ? Number(keywordForm.costPerClick)
        : null,
    };

    try {
      if (editingKeywordId) {
        await updateKeyword({
          id: editingKeywordId,
          data: request,
        }).unwrap();

        setKeywordSuccess("Keyword updated successfully.");
      } else {
        await createKeyword(request).unwrap();

        setKeywordSuccess("Keyword added successfully.");
      }

      setKeywordForm(initialKeywordForm);
      setEditingKeywordId(null);
    } catch (error) {
      setKeywordError(getErrorMessage(error));
    }
  };

  const handleEditKeyword = (
    keyword: (typeof keywords)[number]
  ) => {
    setEditingKeywordId(keyword.id);

    setKeywordForm({
      keyword: keyword.keyword,
      searchIntent: keyword.searchIntent ?? "",
      country: keyword.country ?? "",
      language: keyword.language ?? "",
      searchVolume: keyword.searchVolume?.toString() ?? "",
      keywordDifficulty: keyword.keywordDifficulty?.toString() ?? "",
      costPerClick: keyword.costPerClick?.toString() ?? "",
    });

    setKeywordError("");
    setKeywordSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeleteKeyword = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this keyword?"
    );

    if (!confirmed) return;

    setKeywordError("");
    setKeywordSuccess("");

    try {
      await deleteKeyword(id).unwrap();
      setKeywordSuccess("Keyword deleted successfully.");

      if (editingKeywordId === id) {
        setEditingKeywordId(null);
        setKeywordForm(initialKeywordForm);
      }
    } catch (error) {
      setKeywordError(getErrorMessage(error));
    }
  };

  // ======================================
  // ARTICLE SEO HANDLERS
  // ======================================

  const handleMetadataSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedArticleId) {
      setMetadataError("Select a blog article first.");
      return;
    }

    setMetadataError("");
    setMetadataSuccess("");

    const request = {
      primaryKeywordId: metadataForm.primaryKeywordId || null,
      slug: metadataForm.slug || null,
      metaTitle: metadataForm.metaTitle || null,
      metaDescription: metadataForm.metaDescription || null,
      canonicalUrl: metadataForm.canonicalUrl || null,
      focusKeyword: metadataForm.focusKeyword || null,
    };

    try {
      if (articleMetadata) {
        await updateArticleSEO({
          contentId: selectedArticleId,
          data: request,
        }).unwrap();
      } else {
        await createArticleSEO({
          contentId: selectedArticleId,
          data: request,
        }).unwrap();
      }

      setMetadataSuccess("Article SEO settings saved successfully.");
    } catch (error) {
      setMetadataError(getErrorMessage(error));
    }
  };

  const filteredKeywords = keywords.filter((keyword) =>
    keyword.keyword.toLowerCase().includes(keywordSearch.toLowerCase())
  );

  const handleCancelEdit = () => {
    setEditingKeywordId(null);
    setKeywordForm(initialKeywordForm);
    setKeywordError("");
    setKeywordSuccess("");
  };

  // ======================================
  // RENDER
  // ======================================

  return (
    <div className="min-h-screen bg-[#F8F9F6] px-4 py-8 text-gray-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
              <Target size={15} />
              Search Optimization
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              SEO Workspace
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Manage your target keywords and optimize your blog articles
              for search engines.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#EFF7D9] text-gray-900">
              <Globe size={20} />
            </div>

            <div>
              <p className="text-xs text-gray-500">Tracked keywords</p>
              <p className="text-xl font-bold">{keywords.length}</p>
            </div>
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Keyword library
              </p>
              <Target size={19} className="text-gray-400" />
            </div>

            <p className="mt-3 text-3xl font-bold">{keywords.length}</p>
            <p className="mt-1 text-xs text-gray-400">
              Keywords saved in your workspace
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Blog articles
              </p>
              <FileText size={19} className="text-gray-400" />
            </div>

            <p className="mt-3 text-3xl font-bold">{articles.length}</p>
            <p className="mt-1 text-xs text-gray-400">
              Available articles to optimize
            </p>
          </div>
        </div>

        {/* TABS */}

        <div className="flex flex-wrap gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab("keywords")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "keywords"
                ? "border-[#B8D94B] text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            Keyword Research
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("articles")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "articles"
                ? "border-[#B8D94B] text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            Article SEO
          </button>
        </div>

        {/* ================================== */}
        {/* KEYWORD RESEARCH */}
        {/* ================================== */}

        {activeTab === "keywords" && (
          <div className="grid items-start gap-6 xl:grid-cols-[380px_1fr]">

            {/* KEYWORD FORM */}

            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-bold">
                    {editingKeywordId ? "Edit keyword" : "Add keyword"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Save a keyword to your research library.
                  </p>
                </div>

                <div className="flex size-10 items-center justify-center rounded-xl bg-[#EFF7D9]">
                  {editingKeywordId ? (
                    <Pencil size={18} />
                  ) : (
                    <Plus size={19} />
                  )}
                </div>
              </div>

              <form onSubmit={handleKeywordSubmit} className="space-y-4">
                <div>
                  <label className={labelClass}>Keyword *</label>
                  <input
                    className={inputClass}
                    placeholder="e.g. AI content marketing"
                    value={keywordForm.keyword}
                    onChange={(e) =>
                      setKeywordForm({
                        ...keywordForm,
                        keyword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Search intent</label>
                  <select
                    className={inputClass}
                    value={keywordForm.searchIntent}
                    onChange={(e) =>
                      setKeywordForm({
                        ...keywordForm,
                        searchIntent: e.target.value,
                      })
                    }
                  >
                    <option value="">Select intent</option>
                    <option value="Informational">Informational</option>
                    <option value="Navigational">Navigational</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Transactional">Transactional</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Country</label>
                    <input
                      className={inputClass}
                      placeholder="Nigeria"
                      value={keywordForm.country}
                      onChange={(e) =>
                        setKeywordForm({
                          ...keywordForm,
                          country: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Language</label>
                    <input
                      className={inputClass}
                      placeholder="English"
                      value={keywordForm.language}
                      onChange={(e) =>
                        setKeywordForm({
                          ...keywordForm,
                          language: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Search volume</label>
                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    placeholder="e.g. 1200"
                    value={keywordForm.searchVolume}
                    onChange={(e) =>
                      setKeywordForm({
                        ...keywordForm,
                        searchVolume: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Difficulty (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className={inputClass}
                      placeholder="0 - 100"
                      value={keywordForm.keywordDifficulty}
                      onChange={(e) =>
                        setKeywordForm({
                          ...keywordForm,
                          keywordDifficulty: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>CPC</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      placeholder="e.g. 1.50"
                      value={keywordForm.costPerClick}
                      onChange={(e) =>
                        setKeywordForm({
                          ...keywordForm,
                          costPerClick: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {keywordError && (
                  <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                    {keywordError}
                  </p>
                )}

                {keywordSuccess && (
                  <p className="rounded-lg bg-green-50 p-3 text-xs text-green-700">
                    {keywordSuccess}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={savingKeyword}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C9E66B] px-4 py-3 text-sm font-bold text-gray-900 transition hover:bg-[#B8D94B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingKeyword ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    {editingKeywordId ? "Update keyword" : "Save keyword"}
                  </button>

                  {editingKeywordId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="rounded-xl border border-gray-200 px-4 text-gray-600 hover:bg-gray-50"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* KEYWORD LIST */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-bold">Your keywords</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Manage your tracked search terms.
                  </p>
                </div>

                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#B8D94B] sm:w-64"
                    placeholder="Search keywords..."
                    value={keywordSearch}
                    onChange={(e) => setKeywordSearch(e.target.value)}
                  />
                </div>
              </div>

              {keywordsLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="animate-spin text-gray-400" />
                </div>
              ) : keywordsError ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-red-600">
                    Could not load your keywords.
                  </p>
                  <button
                    onClick={() => refetchKeywords()}
                    className="mt-3 text-sm font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredKeywords.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gray-100">
                    <Target size={22} className="text-gray-400" />
                  </div>
                  <h3 className="mt-4 font-semibold">
                    {keywordSearch
                      ? "No matching keywords"
                      : "No keywords yet"}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm text-gray-500">
                    Add your first target keyword using the form.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-[10px] uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Keyword</th>
                        <th className="px-5 py-4 font-semibold">Intent</th>
                        <th className="px-5 py-4 font-semibold">Volume</th>
                        <th className="px-5 py-4 font-semibold">Difficulty</th>
                        <th className="px-5 py-4 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredKeywords.map((keyword) => (
                        <tr key={keyword.id} className="hover:bg-gray-50/70">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-900">
                              {keyword.keyword}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {keyword.country || "No country"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                              {keyword.searchIntent || "Not set"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {keyword.searchVolume?.toLocaleString() ?? "—"}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {keyword.keywordDifficulty != null
                              ? `${keyword.keywordDifficulty}%`
                              : "—"}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditKeyword(keyword)}
                                title="Edit keyword"
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteKeyword(keyword.id)}
                                title="Delete keyword"
                                className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================================== */}
        {/* ARTICLE SEO */}
        {/* ================================== */}

        {activeTab === "articles" && (
          <div className="grid items-start gap-6 xl:grid-cols-[320px_1fr]">

            {/* ARTICLE SELECTOR */}

            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-bold">Select an article</h2>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Choose a blog article to manage its SEO metadata.
              </p>

              {articlesLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-gray-400" />
                </div>
              ) : articlesError ? (
                <p className="mt-5 text-sm text-red-600">
                  Could not load your blog articles.
                </p>
              ) : articles.length === 0 ? (
                <div className="mt-6 rounded-xl bg-gray-50 p-5 text-center">
                  <FileText
                    size={24}
                    className="mx-auto text-gray-400"
                  />
                  <p className="mt-3 text-sm font-semibold">
                    No blog articles found
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Create and save a blog article first. It will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-2">
                  {articles.map((article) => (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => setSelectedArticleId(article.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selectedArticleId === article.id
                          ? "border-[#B8D94B] bg-[#F6FAEA]"
                          : "border-gray-100 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                            {article.title}
                          </p>
                          <p className="mt-2 text-xs text-gray-400">
                            {article.status === 1
                              ? "Draft"
                              : article.status === 2
                                ? "Scheduled"
                                : article.status === 3
                                  ? "Published"
                                  : "Archived"}
                          </p>
                        </div>

                        {selectedArticleId === article.id && (
                          <span className="mt-1 size-2 shrink-0 rounded-full bg-[#A6C943]" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* METADATA EDITOR */}

            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-bold">Article metadata</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Configure how this article appears in search results.
                  </p>
                </div>

                {articleMetadata && (
                  <span className="w-fit rounded-full bg-[#EFF7D9] px-3 py-1.5 text-xs font-semibold text-gray-700">
                    SEO configured
                  </span>
                )}
              </div>

              {!selectedArticleId ? (
                <div className="py-16 text-center">
                  <FileText
                    size={28}
                    className="mx-auto text-gray-300"
                  />
                  <p className="mt-3 text-sm font-semibold">
                    Select a blog article
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Its SEO settings will appear here.
                  </p>
                </div>
              ) : metadataLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  {metadataQueryError && !articleMetadata && (
                    <div className="mb-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                      SEO metadata is not available yet. You can create it
                      using the form below.
                    </div>
                  )}

                  <form onSubmit={handleMetadataSubmit} className="space-y-5">
                    <div>
                      <label className={labelClass}>Primary keyword</label>
                      <select
                        className={inputClass}
                        value={metadataForm.primaryKeywordId}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            primaryKeywordId: e.target.value,
                          })
                        }
                      >
                        <option value="">No linked keyword</option>
                        {keywords.map((keyword) => (
                          <option key={keyword.id} value={keyword.id}>
                            {keyword.keyword}
                          </option>
                        ))}
                      </select>
                      <p className="mt-2 text-xs text-gray-400">
                        Link this article to one of your tracked keywords.
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>Focus keyword</label>
                      <input
                        className={inputClass}
                        placeholder="e.g. AI content marketing"
                        value={metadataForm.focusKeyword}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            focusKeyword: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div>
                      <label className={labelClass}>SEO title</label>
                      <input
                        className={inputClass}
                        placeholder="Enter your search engine title"
                        maxLength={70}
                        value={metadataForm.metaTitle}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            metaTitle: e.target.value,
                          })
                        }
                      />
                      <p className="mt-2 text-right text-xs text-gray-400">
                        {metadataForm.metaTitle.length}/70 characters
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>Meta description</label>
                      <textarea
                        rows={4}
                        maxLength={170}
                        className={inputClass}
                        placeholder="Write a concise description for search engine results..."
                        value={metadataForm.metaDescription}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            metaDescription: e.target.value,
                          })
                        }
                      />
                      <p className="mt-2 text-right text-xs text-gray-400">
                        {metadataForm.metaDescription.length}/170 characters
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>URL slug</label>
                      <input
                        className={inputClass}
                        placeholder="your-article-url"
                        value={metadataForm.slug}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            slug: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Canonical URL</label>
                      <input
                        type="url"
                        className={inputClass}
                        placeholder="https://example.com/your-article"
                        value={metadataForm.canonicalUrl}
                        onChange={(e) =>
                          setMetadataForm({
                            ...metadataForm,
                            canonicalUrl: e.target.value,
                          })
                        }
                      />
                    </div>

                    {articleMetadata?.wordCount != null && (
                      <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <p className="text-xs text-gray-500">
                          Article word count
                        </p>
                        <p className="mt-1 text-xl font-bold">
                          {articleMetadata.wordCount.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {metadataError && (
                      <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                        {metadataError}
                      </p>
                    )}

                    {metadataSuccess && (
                      <p className="rounded-lg bg-green-50 p-3 text-xs text-green-700">
                        {metadataSuccess}
                      </p>
                    )}

                    <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                      <p className="text-xs text-gray-400">
                        SEO metadata is saved against this article.
                      </p>

                      <button
                        type="submit"
                        disabled={savingMetadata}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#C9E66B] px-6 py-3 text-sm font-bold text-gray-900 transition hover:bg-[#B8D94B] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingMetadata ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <Save size={17} />
                        )}
                        Save SEO settings
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  </form>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
