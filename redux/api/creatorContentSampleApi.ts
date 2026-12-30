
import { baseApi } from "./baseApi";

// REQUEST DTO
export interface CreatorContentSampleRequest {
  creatorId: string;
  content: string;
  title?: string | null;
  platform: string;
  sourceUrl?: string | null;
  publishedAt?: string | null;
}

// RESPONSE DTO
export interface CreatorContentSampleResponse {
  id: string;
  creatorId: string;
  creatorName: string;
  content: string;
  title?: string | null;
  platform: string;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  createdAt: string;
}

// DELETE RESPONSE
interface DeleteCreatorContentSampleResponse {
  message: string;
}

export const creatorContentSampleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET ALL SAMPLES FOR A CREATOR
    getCreatorContentSamples: builder.query<
      CreatorContentSampleResponse[],
      string
    >({
      query: (creatorId) => ({
        url: `/api/creator-content-samples/creator/${creatorId}`,
        method: "GET",
      }),
      providesTags: (result, error, creatorId) => [
        { type: "CreatorContentSample", id: creatorId },
        ...(result ?? []).map((sample) => ({
          type: "CreatorContentSample" as const,
          id: sample.id,
        })),
      ],
    }),

    // GET SINGLE SAMPLE
    getCreatorContentSampleById: builder.query<
      CreatorContentSampleResponse,
      string
    >({
      query: (sampleId) => ({
        url: `/api/creator-content-samples/${sampleId}`,
        method: "GET",
      }),
      providesTags: (result, error, sampleId) => [
        { type: "CreatorContentSample", id: sampleId },
      ],
    }),

    // CREATE SAMPLE
    createCreatorContentSample: builder.mutation<
      CreatorContentSampleResponse,
      CreatorContentSampleRequest
    >({
      query: (data) => ({
        url: "/api/creator-content-samples",
        method: "POST",
        data,
      }),
      invalidatesTags: (result, error, data) => [
        { type: "CreatorContentSample", id: data.creatorId },
      ],
    }),

    // UPDATE SAMPLE
    updateCreatorContentSample: builder.mutation<
      CreatorContentSampleResponse,
      {
        sampleId: string;
        data: CreatorContentSampleRequest;
      }
    >({
      query: ({ sampleId, data }) => ({
        url: `/api/creator-content-samples/${sampleId}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (result, error, { sampleId, data }) => [
        { type: "CreatorContentSample", id: sampleId },
        { type: "CreatorContentSample", id: data.creatorId },
      ],
    }),

    // DELETE SAMPLE
    deleteCreatorContentSample: builder.mutation<
      DeleteCreatorContentSampleResponse,
      { sampleId: string; creatorId: string }
    >({
      query: ({ sampleId }) => ({
        url: `/api/creator-content-samples/${sampleId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { sampleId, creatorId }) => [
        { type: "CreatorContentSample", id: sampleId },
        { type: "CreatorContentSample", id: creatorId },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCreatorContentSamplesQuery,
  useGetCreatorContentSampleByIdQuery,
  useCreateCreatorContentSampleMutation,
  useUpdateCreatorContentSampleMutation,
  useDeleteCreatorContentSampleMutation,
} = creatorContentSampleApi;
