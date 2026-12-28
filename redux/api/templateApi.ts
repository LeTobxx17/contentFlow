
import { baseApi } from "./baseApi";

export interface TemplateRequest {
  name: string;
  description: string;
  contentType: string;
  templatePrompt: string;
  isPublic: boolean;
}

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

export interface GetTemplatesParams {
  contentType?: string;
}

export const templateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTemplates: builder.query<TemplateResponse[], GetTemplatesParams | void>({
      query: (params) => ({
        url: "/api/template",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((template) => ({
                type: "ContentTemplate" as const,
                id: template.id,
              })),
              { type: "ContentTemplate", id: "LIST" },
            ]
          : [{ type: "ContentTemplate", id: "LIST" }],
    }),

    getTemplate: builder.query<TemplateResponse, string>({
      query: (id) => ({
        url: `/api/template/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [
        { type: "ContentTemplate", id },
      ],
    }),

    createTemplate: builder.mutation<TemplateResponse, TemplateRequest>({
      query: (data) => ({
        url: "/api/template",
        method: "POST",
        data,
      }),
      invalidatesTags: [{ type: "ContentTemplate", id: "LIST" }],
    }),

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

export const {
  useGetTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useUpdateTemplateStatusMutation,
  useDeleteTemplateMutation,
} = templateApi;
