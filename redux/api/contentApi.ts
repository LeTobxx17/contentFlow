
import { baseApi } from "./baseApi";

// ==========================================
// ENUMS
// ==========================================

export enum ContentType {
  SocialPost = 1,
  BlogArticle = 2,
  MarketingCopy = 3,
  EmailCopy = 4,
  WebsiteCopy = 5,
  ProductDescription = 6,
}

export enum ContentStatus {
  Draft = 1,
  Scheduled = 2,
  Published = 3,
  Archived = 4,
}

// ==========================================
// AI GENERATION REQUEST
// ==========================================

export interface GenerateContentRequest {
  title: string;
  prompt: string;
  type: ContentType;

  platform?: string | null;

  contentLength?: string | null;
  contentObjective?: string | null;
  outputFormat?: string | null;

  targetAudience?: string | null;
  language?: string | null;

  primaryKeywordId?: string | null;
  additionalKeywordIds: string[];

  targetKeyword?: string | null;
  additionalKeywords: string[];

  callToAction?: string | null;
  additionalInstructions?: string | null;

  contentPillarId?: string | null;
  campaignId?: string | null;

  // CREATOR STYLE GUIDES
  creatorStyleGuideIds: string[];

  saveAsDraft: boolean;
}

// ==========================================
// AI GENERATION RESPONSE
// ==========================================

export interface GenerateContentResponse {
  contentId: string | null;

  title: string;
  generatedContent: string;

  type: ContentType;
  isSaved: boolean;

  platform: string | null;

  contentLength: string | null;
  contentObjective: string | null;
  outputFormat: string | null;

  targetAudience: string | null;
  language: string | null;

  targetKeyword: string | null;

  // CREATOR STYLE GUIDES APPLIED
  appliedCreatorStyleGuideIds: string[];
  appliedCreatorStyleGuideNames: string[];

  model: string;

  promptTokens: number;
  completionTokens: number;
  totalTokens: number;

  estimatedCost: number;

  generatedAt: string;
}

// ==========================================
// AI USAGE RESPONSE
// ==========================================

export interface AIUsageResponse {
  id: string;
  contentId: string | null;

  model: string;
  taskType: string;

  promptTokens: number;
  completionTokens: number;
  totalTokens: number;

  estimatedCost: number;

  isSuccessful: boolean;
  errorMessage: string | null;

  createdAt: string;
}

// ==========================================
// CONTENT RESPONSE
// ==========================================

export interface ContentResponse {
  id: string;

  contentPillarId: string | null;
  campaignId: string | null;

  title: string;
  body: string;

  type: ContentType;
  status: ContentStatus;

  platform: string | null;

  targetKeyword: string | null;
  metaDescription: string | null;

  isAiGenerated: boolean;

  scheduledAt: string | null;
  publishedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

// ==========================================
// CONTENT LIST RESPONSE
// ==========================================

export interface ContentListResponse {
  items: ContentResponse[];

  page: number;
  pageSize: number;

  totalCount: number;
  totalPages: number;

  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// ==========================================
// CONTENT VERSION RESPONSE
// ==========================================

export interface ContentVersionResponse {
  id: string;
  contentId: string;

  title: string;
  body: string;

  changeDescription: string | null;

  isAiGenerated: boolean;

  createdAt: string;
}

// ==========================================
// UPDATE CONTENT REQUEST
// ==========================================

export interface UpdateContentRequest {
  title: string;
  body: string;

  contentPillarId?: string | null;
  campaignId?: string | null;

  platform?: string | null;

  targetKeyword?: string | null;
  metaDescription?: string | null;

  changeDescription?: string | null;
}

// ==========================================
// UPDATE CONTENT STATUS REQUEST
// ==========================================

export interface UpdateContentStatusRequest {
  status: ContentStatus;
}

// ==========================================
// GET CONTENTS QUERY PARAMETERS
// ==========================================

export interface GetContentsParams {
  page?: number;
  pageSize?: number;
  status?: ContentStatus;
  type?: ContentType;
}

// ==========================================
// CONTENT API
// ==========================================

export const contentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ======================================
    // AI GENERATION
    // POST: /api/ai/generate
    // ======================================

    generateContent: builder.mutation<
      GenerateContentResponse,
      GenerateContentRequest
    >({
      query: (data) => ({
        url: "/api/ai/generate",
        method: "POST",
        data,
      }),

      invalidatesTags: (result) =>
        result
          ? [
              { type: "Content", id: "LIST" },
              "AIUsage",
            ]
          : [],
    }),

    // ======================================
    // AI USAGE HISTORY
    // GET: /api/ai/usage
    // ======================================

    getAIUsage: builder.query<AIUsageResponse[], void>({
      query: () => ({
        url: "/api/ai/usage",
        method: "GET",
      }),

      providesTags: ["AIUsage"],
    }),

    // ======================================
    // GET ALL CONTENT
    // GET: /api/content
    // ======================================

    getContents: builder.query<
      ContentListResponse,
      GetContentsParams | void
    >({
      query: (params) => ({
        url: "/api/content",
        method: "GET",
        params: {
          ...(params ?? {}),
        },
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({
                type: "Content" as const,
                id,
              })),
              { type: "Content" as const, id: "LIST" },
            ]
          : [{ type: "Content", id: "LIST" }],
    }),

    // ======================================
    // GET SINGLE CONTENT
    // GET: /api/content/{id}
    // ======================================

    getContent: builder.query<ContentResponse, string>({
      query: (id) => ({
        url: `/api/content/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "Content", id },
      ],
    }),

    // ======================================
    // UPDATE CONTENT
    // PUT: /api/content/{id}
    // ======================================

    updateContent: builder.mutation<
      ContentResponse,
      { id: string; data: UpdateContentRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/content/${id}`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: "Content", id },
              { type: "Content", id: "LIST" },
              { type: "ContentVersion", id },
            ]
          : [],
    }),

    // ======================================
    // UPDATE CONTENT STATUS
    // PATCH: /api/content/{id}/status
    // ======================================

    updateContentStatus: builder.mutation<
      ContentResponse,
      { id: string; data: UpdateContentStatusRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/content/${id}/status`,
        method: "PATCH",
        data,
      }),

      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: "Content", id },
              { type: "Content", id: "LIST" },
            ]
          : [],
    }),

    // ======================================
    // ARCHIVE CONTENT
    // DELETE: /api/content/{id}
    // ======================================

    deleteContent: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/api/content/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (result, _error, id) =>
        result
          ? [
              { type: "Content", id },
              { type: "Content", id: "LIST" },
            ]
          : [],
    }),

    // ======================================
    // GET CONTENT VERSION HISTORY
    // GET: /api/content/{id}/versions
    // ======================================

    getContentVersions: builder.query<
      ContentVersionResponse[],
      string
    >({
      query: (id) => ({
        url: `/api/content/${id}/versions`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "ContentVersion", id },
      ],
    }),

    // ======================================
    // RESTORE CONTENT VERSION
    // POST: /api/content/{id}/versions/{versionId}/restore
    // ======================================

    restoreContentVersion: builder.mutation<
      ContentResponse,
      { id: string; versionId: string }
    >({
      query: ({ id, versionId }) => ({
        url: `/api/content/${id}/versions/${versionId}/restore`,
        method: "POST",
      }),

      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: "Content", id },
              { type: "Content", id: "LIST" },
              { type: "ContentVersion", id },
            ]
          : [],
    }),
  }),
});

// ==========================================
// EXPORT GENERATED HOOKS
// ==========================================

export const {
  useGenerateContentMutation,
  useGetAIUsageQuery,

  useGetContentsQuery,
  useGetContentQuery,

  useUpdateContentMutation,
  useUpdateContentStatusMutation,
  useDeleteContentMutation,

  useGetContentVersionsQuery,
  useRestoreContentVersionMutation,
} = contentApi;
