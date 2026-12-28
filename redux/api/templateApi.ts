
import { baseApi } from "./baseApi";

// ==========================================
// REQUEST TYPES
// ==========================================

export interface TemplateRequest {
  name: string;
  description: string;
  contentType: string;
  templatePrompt: string;
  isPublic: boolean;
}

// ==========================================
// RESPONSE TYPES
// ==========================================

export interface TemplateResponse {
  id: string;
  userId: string | null;
  name: string;
  description: string;
  contentType: string;
  templatePrompt: string;
  isPublic: boolean;
  isActive: boolean;
  isSystemTemplate: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// QUERY PARAMETERS
// ==========================================

export interface GetTemplatesParams {
  contentType?: string;
}

// ==========================================
// TEMPLATE API
// ==========================================

export const templateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ======================================
    // GET ALL TEMPLATES
    // GET: /api/template
    // ======================================

    getTemplates: builder.query<
      TemplateResponse[],
      GetTemplatesParams | void
    >({
      query: (params) => ({
        url: "/api/template",
        method: "GET",
        params: {
          ...(params ?? {}),
        },
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.map((template) => ({
                type: "ContentTemplate" as const,
                id: template.id,
              })),
              { type: "ContentTemplate" as const, id: "LIST" },
            ]
          : [{ type: "ContentTemplate" as const, id: "LIST" }],
    }),

    // ======================================
    // GET SINGLE TEMPLATE
    // GET: /api/template/{id}
    // ======================================

    getTemplate: builder.query<TemplateResponse, string>({
      query: (id) => ({
        url: `/api/template/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "ContentTemplate", id },
      ],
    }),

    // ======================================
    // CREATE TEMPLATE
    // POST: /api/template
    // ======================================

    createTemplate: builder.mutation<
      TemplateResponse,
      TemplateRequest
    >({
      query: (data) => ({
        url: "/api/template",
        method: "POST",
        data,
      }),

      invalidatesTags: [
        { type: "ContentTemplate", id: "LIST" },
      ],
    }),

    // ======================================
    // UPDATE TEMPLATE
    // PUT: /api/template/{id}
    // ======================================

    updateTemplate: builder.mutation<
      TemplateResponse,
      { id: string; data: TemplateRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/template/${id}`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContentTemplate", id },
        { type: "ContentTemplate", id: "LIST" },
      ],
    }),

    // ======================================
    // UPDATE TEMPLATE STATUS
    // PATCH: /api/template/{id}/status
    // ======================================

    updateTemplateStatus: builder.mutation<
      TemplateResponse,
      { id: string; isActive: boolean }
    >({
      query: ({ id, isActive }) => ({
        url: `/api/template/${id}/status`,
        method: "PATCH",
        params: { isActive },
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContentTemplate", id },
        { type: "ContentTemplate", id: "LIST" },
      ],
    }),

    // ======================================
    // DELETE TEMPLATE
    // DELETE: /api/template/{id}
    // ======================================

    deleteTemplate: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/template/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "ContentTemplate", id },
        { type: "ContentTemplate", id: "LIST" },
      ],
    }),
  }),
});

// ==========================================
// EXPORTED HOOKS
// ==========================================

export const {
  useGetTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useUpdateTemplateStatusMutation,
  useDeleteTemplateMutation,
} = templateApi;
