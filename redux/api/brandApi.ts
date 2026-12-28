
import { baseApi } from "./baseApi";

// ==============================
// REQUEST TYPES
// ==============================

export interface BrandProfileRequest {
  brandName: string;
  description?: string | null;
  websiteUrl?: string | null;
  industry?: string | null;
  targetAudience?: string | null;
  primaryGoal?: string | null;
}

export interface BrandVoiceRequest {
  tone: string;
  writingStyle?: string | null;
  preferredLanguage?: string | null;
  wordsToUse?: string | null;
  wordsToAvoid?: string | null;
  additionalInstructions?: string | null;
}

export interface ContentPillarRequest {
  name: string;
  description?: string | null;
}

// ==============================
// RESPONSE TYPES
// ==============================

export interface BrandProfileResponse {
  id: string;
  brandName: string;
  description: string | null;
  websiteUrl: string | null;
  industry: string | null;
  targetAudience: string | null;
  primaryGoal: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BrandVoiceResponse {
  id: string;
  tone: string;
  writingStyle: string | null;
  preferredLanguage: string | null;
  wordsToUse: string | null;
  wordsToAvoid: string | null;
  additionalInstructions: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPillarResponse {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==============================
// BRAND API
// ==============================

export const brandApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // BRAND PROFILE

    getBrand: builder.query<BrandProfileResponse, void>({
      query: () => ({
        url: "/api/brand",
        method: "GET",
      }),
      providesTags: ["BrandProfile"],
    }),

    createBrand: builder.mutation<
      BrandProfileResponse,
      BrandProfileRequest
    >({
      query: (data) => ({
        url: "/api/brand",
        method: "POST",
        data,
      }),
      invalidatesTags: ["BrandProfile"],
    }),

    updateBrand: builder.mutation<
      BrandProfileResponse,
      BrandProfileRequest
    >({
      query: (data) => ({
        url: "/api/brand",
        method: "PUT",
        data,
      }),
      invalidatesTags: ["BrandProfile"],
    }),

    // BRAND VOICE

    getBrandVoice: builder.query<BrandVoiceResponse, void>({
      query: () => ({
        url: "/api/brand/voice",
        method: "GET",
      }),
      providesTags: ["BrandVoice"],
    }),

    saveBrandVoice: builder.mutation<
      BrandVoiceResponse,
      BrandVoiceRequest
    >({
      query: (data) => ({
        url: "/api/brand/voice",
        method: "PUT",
        data,
      }),
      invalidatesTags: ["BrandVoice"],
    }),

    // CONTENT PILLARS

    getContentPillars: builder.query<
      ContentPillarResponse[],
      void
    >({
      query: () => ({
        url: "/api/brand/pillars",
        method: "GET",
      }),
      providesTags: ["ContentPillar"],
    }),

    createContentPillar: builder.mutation<
      ContentPillarResponse,
      ContentPillarRequest
    >({
      query: (data) => ({
        url: "/api/brand/pillars",
        method: "POST",
        data,
      }),
      invalidatesTags: ["ContentPillar"],
    }),

    updateContentPillar: builder.mutation<
      ContentPillarResponse,
      { id: string; data: ContentPillarRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/brand/pillars/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["ContentPillar"],
    }),

    deleteContentPillar: builder.mutation<
      { message: string },
      string
    >({
      query: (id) => ({
        url: `/api/brand/pillars/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ContentPillar"],
    }),

  }),
});

export const {
  useGetBrandQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,

  useGetBrandVoiceQuery,
  useSaveBrandVoiceMutation,

  useGetContentPillarsQuery,
  useCreateContentPillarMutation,
  useUpdateContentPillarMutation,
  useDeleteContentPillarMutation,
} = brandApi;
