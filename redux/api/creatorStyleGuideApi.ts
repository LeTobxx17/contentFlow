
import { baseApi } from "./baseApi";

// REQUEST DTO
export interface CreatorStyleGuideRequest {
  creatorAnalysisId: string;
  name: string;
  description?: string | null;
  additionalInstructions?: string | null;
}

// RESPONSE DTO
export interface CreatorStyleGuideResponse {
  id: string;
  creatorAnalysisId: string;
  creatorName: string;
  name: string;
  description: string | null;
  tone: string;
  hookTechniques: string;
  sentenceStructure: string;
  storytellingApproach: string;
  vocabularyStyle: string;
  contentStructure: string;
  engagementTechniques: string;
  additionalInstructions: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const creatorStyleGuideApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET ALL STYLE GUIDES
    getCreatorStyleGuides: builder.query<
      CreatorStyleGuideResponse[],
      void
    >({
      query: () => ({
        url: "/api/creator-style-guides",
        method: "GET",
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((guide) => ({
                type: "CreatorStyleGuide" as const,
                id: guide.id,
              })),
              { type: "CreatorStyleGuide", id: "LIST" },
            ]
          : [{ type: "CreatorStyleGuide", id: "LIST" }],
    }),

    // GET STYLE GUIDE BY ID
    getCreatorStyleGuideById: builder.query<
      CreatorStyleGuideResponse,
      string
    >({
      query: (guideId) => ({
        url: `/api/creator-style-guides/${guideId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, guideId) => [
        { type: "CreatorStyleGuide", id: guideId },
      ],
    }),

    // CREATE STYLE GUIDE
    createCreatorStyleGuide: builder.mutation<
      CreatorStyleGuideResponse,
      CreatorStyleGuideRequest
    >({
      query: (data) => ({
        url: "/api/creator-style-guides",
        method: "POST",
        data,
      }),
      invalidatesTags: [
        { type: "CreatorStyleGuide", id: "LIST" },
      ],
    }),

    // UPDATE STYLE GUIDE
    updateCreatorStyleGuide: builder.mutation<
      CreatorStyleGuideResponse,
      {
        guideId: string;
        data: CreatorStyleGuideRequest;
      }
    >({
      query: ({ guideId, data }) => ({
        url: `/api/creator-style-guides/${guideId}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { guideId }) => [
        { type: "CreatorStyleGuide", id: guideId },
        { type: "CreatorStyleGuide", id: "LIST" },
      ],
    }),

    // ACTIVATE / DEACTIVATE STYLE GUIDE
    updateCreatorStyleGuideStatus: builder.mutation<
      void,
      {
        guideId: string;
        isActive: boolean;
      }
    >({
      query: ({ guideId, isActive }) => ({
        url: `/api/creator-style-guides/${guideId}/status`,
        method: "PATCH",
        data: isActive,
      }),
      invalidatesTags: (_result, _error, { guideId }) => [
        { type: "CreatorStyleGuide", id: guideId },
        { type: "CreatorStyleGuide", id: "LIST" },
      ],
    }),

    // DELETE STYLE GUIDE
    deleteCreatorStyleGuide: builder.mutation<void, string>({
      query: (guideId) => ({
        url: `/api/creator-style-guides/${guideId}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: "CreatorStyleGuide", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetCreatorStyleGuidesQuery,
  useGetCreatorStyleGuideByIdQuery,
  useCreateCreatorStyleGuideMutation,
  useUpdateCreatorStyleGuideMutation,
  useUpdateCreatorStyleGuideStatusMutation,
  useDeleteCreatorStyleGuideMutation,
} = creatorStyleGuideApi;
