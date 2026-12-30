
import { baseApi } from "./baseApi";

// ANALYSIS REQUEST
export interface CreatorAnalysisRequest {
  creatorId: string;
  name?: string | null;
  sampleIds: string[];
}

// ANALYSIS RESPONSE
export interface CreatorAnalysisResponse {
  id: string;
  creatorId: string;
  creatorName: string;
  name?: string | null;
  summary: string;
  tone: string;
  hookTechniques: string;
  sentenceStructure: string;
  storytellingApproach: string;
  vocabularyStyle: string;
  contentStructure: string;
  engagementTechniques: string;
  strengths: string;
  recommendations: string;
  sampleCount: number;
  createdAt: string;
  updatedAt: string;
}

// DELETE RESPONSE
interface DeleteCreatorAnalysisResponse {
  message: string;
}

export const creatorAnalysisApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET ALL ANALYSES
    getCreatorAnalyses: builder.query<CreatorAnalysisResponse[], void>({
      query: () => ({
        url: "/api/creator-analyses",
        method: "GET",
      }),
      providesTags: (result) => [
        { type: "CreatorAnalysis", id: "LIST" },
        ...(result ?? []).map((analysis) => ({
          type: "CreatorAnalysis" as const,
          id: analysis.id,
        })),
      ],
    }),

    // GET ANALYSIS BY ID
    getCreatorAnalysisById: builder.query<CreatorAnalysisResponse, string>({
      query: (analysisId) => ({
        url: `/api/creator-analyses/${analysisId}`,
        method: "GET",
      }),
      providesTags: (result, error, analysisId) => [
        { type: "CreatorAnalysis", id: analysisId },
      ],
    }),

    // ANALYSE CREATOR WRITING
    analyzeCreator: builder.mutation<
      CreatorAnalysisResponse,
      CreatorAnalysisRequest
    >({
      query: (data) => ({
        url: "/api/creator-analyses/analyze",
        method: "POST",
        data,
      }),
      invalidatesTags: [
        { type: "CreatorAnalysis", id: "LIST" },
      ],
    }),

    // DELETE ANALYSIS
    deleteCreatorAnalysis: builder.mutation<
      DeleteCreatorAnalysisResponse,
      string
    >({
      query: (analysisId) => ({
        url: `/api/creator-analyses/${analysisId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, analysisId) => [
        { type: "CreatorAnalysis", id: analysisId },
        { type: "CreatorAnalysis", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCreatorAnalysesQuery,
  useGetCreatorAnalysisByIdQuery,
  useAnalyzeCreatorMutation,
  useDeleteCreatorAnalysisMutation,
} = creatorAnalysisApi;
