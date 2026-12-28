
import { baseApi } from "./baseApi";

// ==========================================
// REQUEST TYPES
// ==========================================

export interface CampaignRequest {
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

// ==========================================
// RESPONSE TYPES
// ==========================================

export interface CampaignResponse {
  id: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  contentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DeleteCampaignResponse {
  message: string;
}

// ==========================================
// CAMPAIGN API
// ==========================================

export const campaignApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // GET ALL CAMPAIGNS
    getCampaigns: builder.query<CampaignResponse[], void>({
      query: () => ({
        url: "/api/campaign",
        method: "GET",
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.map((campaign) => ({
                type: "Campaign" as const,
                id: campaign.id,
              })),
              { type: "Campaign" as const, id: "LIST" },
            ]
          : [{ type: "Campaign", id: "LIST" }],
    }),

    // GET CAMPAIGN BY ID
    getCampaign: builder.query<CampaignResponse, string>({
      query: (id) => ({
        url: `/api/campaign/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [
        { type: "Campaign", id },
      ],
    }),

    // CREATE CAMPAIGN
    createCampaign: builder.mutation<
      CampaignResponse,
      CampaignRequest
    >({
      query: (data) => ({
        url: "/api/campaign",
        method: "POST",
        data,
      }),

      invalidatesTags: [
        { type: "Campaign", id: "LIST" },
      ],
    }),

    // UPDATE CAMPAIGN
    updateCampaign: builder.mutation<
      CampaignResponse,
      { id: string; data: CampaignRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/campaign/${id}`,
        method: "PUT",
        data,
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "Campaign", id },
        { type: "Campaign", id: "LIST" },
      ],
    }),

    // ACTIVATE / DEACTIVATE CAMPAIGN
    updateCampaignStatus: builder.mutation<
      CampaignResponse,
      { id: string; isActive: boolean }
    >({
      query: ({ id, isActive }) => ({
        url: `/api/campaign/${id}/status`,
        method: "PATCH",
        params: { isActive },
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "Campaign", id },
        { type: "Campaign", id: "LIST" },
      ],
    }),

    // DELETE CAMPAIGN
    deleteCampaign: builder.mutation<
      DeleteCampaignResponse,
      string
    >({
      query: (id) => ({
        url: `/api/campaign/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "Campaign", id },
        { type: "Campaign", id: "LIST" },
      ],
    }),

  }),

  overrideExisting: false,
});

// ==========================================
// EXPORTED HOOKS
// ==========================================

export const {
  useGetCampaignsQuery,
  useGetCampaignQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
} = campaignApi;
