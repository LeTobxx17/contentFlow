
import { baseApi } from "./baseApi";

// ==========================================
// REQUEST TYPES
// ==========================================

export interface SEOKeywordRequest {
  keyword: string;
  searchIntent?: string | null;
  country?: string | null;
  language?: string | null;
  searchVolume?: number | null;
  keywordDifficulty?: number | null;
  costPerClick?: number | null;
}

export interface SEOArticleMetadataRequest {
  primaryKeywordId?: string | null;
  slug?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  focusKeyword?: string | null;
}

// ==========================================
// RESPONSE TYPES
// ==========================================

export interface SEOKeywordResponse {
  id: string;
  keyword: string;
  searchIntent?: string | null;
  country?: string | null;
  language?: string | null;
  searchVolume?: number | null;
  keywordDifficulty?: number | null;
  costPerClick?: number | null;
  createdAt: string;
}

export interface SEOArticleMetadataResponse {
  id: string;
  contentId: string;
  primaryKeywordId?: string | null;
  primaryKeyword?: string | null;
  slug?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  focusKeyword?: string | null;
  wordCount?: number | null;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// SEO API
// ==========================================

export const seoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ======================================
    // SEO KEYWORDS
    // ======================================

    getSEOKeywords: builder.query<SEOKeywordResponse[], void>({
      query: () => ({
        url: "/api/seo/keywords",
        method: "GET",
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "SEOKeyword" as const,
                id,
              })),
              { type: "SEOKeyword" as const, id: "LIST" },
            ]
          : [{ type: "SEOKeyword" as const, id: "LIST" }],
    }),

    getSEOKeyword: builder.query<SEOKeywordResponse, string>({
      query: (id) => ({
        url: `/api/seo/keywords/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "SEOKeyword", id },
      ],
    }),

    createSEOKeyword: builder.mutation<
      SEOKeywordResponse,
      SEOKeywordRequest
    >({
      query: (data) => ({
        url: "/api/seo/keywords",
        method: "POST",
        data,
      }),

      invalidatesTags: [
        { type: "SEOKeyword", id: "LIST" },
      ],
    }),

    updateSEOKeyword: builder.mutation<
      SEOKeywordResponse,
      { id: string; data: SEOKeywordRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/seo/keywords/${id}`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "SEOKeyword", id },
        { type: "SEOKeyword", id: "LIST" },
      ],
    }),

    deleteSEOKeyword: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/seo/keywords/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "SEOKeyword", id },
        { type: "SEOKeyword", id: "LIST" },
      ],
    }),

    // ======================================
    // SEO ARTICLE METADATA
    // ======================================

    getArticleSEO: builder.query<
      SEOArticleMetadataResponse,
      string
    >({
      query: (contentId) => ({
        url: `/api/seo/articles/${contentId}/metadata`,
        method: "GET",
      }),

      providesTags: (_result, _error, contentId) => [
        { type: "SEOArticleMetadata", id: contentId },
      ],
    }),

    createArticleSEO: builder.mutation<
      SEOArticleMetadataResponse,
      { contentId: string; data: SEOArticleMetadataRequest }
    >({
      query: ({ contentId, data }) => ({
        url: `/api/seo/articles/${contentId}/metadata`,
        method: "POST",
        data,
      }),

      invalidatesTags: (_result, _error, { contentId }) => [
        { type: "SEOArticleMetadata", id: contentId },
      ],
    }),

    updateArticleSEO: builder.mutation<
      SEOArticleMetadataResponse,
      { contentId: string; data: SEOArticleMetadataRequest }
    >({
      query: ({ contentId, data }) => ({
        url: `/api/seo/articles/${contentId}/metadata`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (_result, _error, { contentId }) => [
        { type: "SEOArticleMetadata", id: contentId },
      ],
    }),

    deleteArticleSEO: builder.mutation<void, string>({
      query: (contentId) => ({
        url: `/api/seo/articles/${contentId}/metadata`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, contentId) => [
        { type: "SEOArticleMetadata", id: contentId },
      ],
    }),

  }),
});

// ==========================================
// EXPORTED HOOKS
// ==========================================

export const {
  useGetSEOKeywordsQuery,
  useGetSEOKeywordQuery,
  useCreateSEOKeywordMutation,
  useUpdateSEOKeywordMutation,
  useDeleteSEOKeywordMutation,

  useGetArticleSEOQuery,
  useCreateArticleSEOMutation,
  useUpdateArticleSEOMutation,
  useDeleteArticleSEOMutation,
} = seoApi;
