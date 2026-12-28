
import { baseApi } from "./baseApi";

export interface PublishingLogResponse {
  id: string;
  scheduledPostId: string;
  contentTitle: string;
  platform: string;
  status: string;
  responseMessage: string | null;
  externalPostId: string | null;
  attemptNumber: number;
  attemptedAt: string;
}

export interface MarkAsPublishedRequest {
  responseMessage?: string | null;
  externalPostId?: string | null;
}

export interface MarkAsPublishedResponse {
  message: string;
}

export const publishingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET ALL PUBLISHING HISTORY
    getPublishingHistory: builder.query<PublishingLogResponse[], void>({
      query: () => ({
        url: "/api/publishing/history",
        method: "GET",
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((log) => ({
                type: "PublishingHistory" as const,
                id: log.id,
              })),
              { type: "PublishingHistory" as const, id: "LIST" },
            ]
          : [{ type: "PublishingHistory" as const, id: "LIST" }],
    }),

    // GET HISTORY FOR ONE SCHEDULED POST
    getPostPublishingHistory: builder.query<
      PublishingLogResponse[],
      string
    >({
      query: (scheduledPostId) => ({
        url: `/api/publishing/${scheduledPostId}/history`,
        method: "GET",
      }),
      providesTags: (result, error, scheduledPostId) => [
        {
          type: "PublishingHistory" as const,
          id: scheduledPostId,
        },
      ],
    }),

    // MARK SCHEDULED POST AS PUBLISHED
    markAsPublished: builder.mutation<
      MarkAsPublishedResponse,
      { scheduledPostId: string; data?: MarkAsPublishedRequest }
    >({
      query: ({ scheduledPostId, data }) => ({
        url: `/api/publishing/${scheduledPostId}/mark-published`,
        method: "POST",
        data: data ?? {},
      }),
      invalidatesTags: (result, error, { scheduledPostId }) => [
        { type: "PublishingHistory", id: "LIST" },
        { type: "PublishingHistory", id: scheduledPostId },
        { type: "ScheduledPost", id: "LIST" },
        { type: "Content", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetPublishingHistoryQuery,
  useGetPostPublishingHistoryQuery,
  useMarkAsPublishedMutation,
} = publishingApi;
