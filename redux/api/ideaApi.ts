
import { baseApi } from "./baseApi";

// ==========================================
// REQUEST TYPES
// ==========================================

export interface IdeaRequest {
  contentPillarId?: string | null;
  title: string;
  description: string;
  source?: string | null;
  notes?: string | null;
}

export interface UpdateIdeaStatusRequest {
  isUsed: boolean;
}

// ==========================================
// RESPONSE TYPES
// ==========================================

export interface IdeaResponse {
  id: string;
  contentPillarId: string | null;
  contentPillarName: string | null;
  title: string;
  description: string;
  source: string | null;
  notes: string | null;
  isUsed: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// QUERY PARAMETERS
// ==========================================

export interface GetIdeasParams {
  isUsed?: boolean;
  contentPillarId?: string;
}

// ==========================================
// IDEA API
// ==========================================

export const ideaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ======================================
    // GET ALL IDEAS
    // GET: /api/idea
    // ======================================

    getIdeas: builder.query<IdeaResponse[], GetIdeasParams | void>({
      query: (params) => ({
        url: "/api/idea",
        method: "GET",
        params: {
          ...(params ?? {}),
        },
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.map((idea) => ({
                type: "ContentIdea" as const,
                id: idea.id,
              })),
              { type: "ContentIdea" as const, id: "LIST" },
            ]
          : [{ type: "ContentIdea" as const, id: "LIST" }],
    }),

    // ======================================
    // GET SINGLE IDEA
    // GET: /api/idea/{id}
    // ======================================

    getIdea: builder.query<IdeaResponse, string>({
      query: (id) => ({
        url: `/api/idea/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "ContentIdea", id },
      ],
    }),

    // ======================================
    // CREATE IDEA
    // POST: /api/idea
    // ======================================

    createIdea: builder.mutation<IdeaResponse, IdeaRequest>({
      query: (data) => ({
        url: "/api/idea",
        method: "POST",
        data,
      }),

      invalidatesTags: [
        { type: "ContentIdea", id: "LIST" },
      ],
    }),

    // ======================================
    // UPDATE IDEA
    // PUT: /api/idea/{id}
    // ======================================

    updateIdea: builder.mutation<
      IdeaResponse,
      { id: string; data: IdeaRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/idea/${id}`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContentIdea", id },
        { type: "ContentIdea", id: "LIST" },
      ],
    }),

    // ======================================
    // MARK IDEA AS USED / UNUSED
    // PATCH: /api/idea/{id}/status
    // ======================================

    updateIdeaStatus: builder.mutation<
      IdeaResponse,
      { id: string; data: UpdateIdeaStatusRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/idea/${id}/status`,
        method: "PATCH",
        data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContentIdea", id },
        { type: "ContentIdea", id: "LIST" },
      ],
    }),

    // ======================================
    // DELETE IDEA
    // DELETE: /api/idea/{id}
    // ======================================

    deleteIdea: builder.mutation<
      { message: string },
      string
    >({
      query: (id) => ({
        url: `/api/idea/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "ContentIdea", id },
        { type: "ContentIdea", id: "LIST" },
      ],
    }),
  }),
});

// ==========================================
// EXPORTED HOOKS
// ==========================================

export const {
  useGetIdeasQuery,
  useGetIdeaQuery,
  useCreateIdeaMutation,
  useUpdateIdeaMutation,
  useUpdateIdeaStatusMutation,
  useDeleteIdeaMutation,
} = ideaApi;
