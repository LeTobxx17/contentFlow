
import { baseApi } from "./baseApi";

// ==============================
// REQUEST TYPES
// ==============================

export interface SchedulePostRequest {
  contentId: string;
  platform: string;
  scheduledAt: string;
}

// ==============================
// RESPONSE TYPES
// ==============================

export interface ScheduledPostResponse {
  id: string;
  contentId: string;
  title: string;
  platform: string;
  scheduledAt: string;
  status: string;
  publishedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
}

// ==============================
// API
// ==============================

export const scheduledPostApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET ALL SCHEDULED POSTS
    getScheduledPosts: builder.query<ScheduledPostResponse[], void>({
      query: () => ({
        url: "/api/scheduled-posts",
        method: "GET",
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((post) => ({
                type: "ScheduledPost" as const,
                id: post.id,
              })),
              { type: "ScheduledPost" as const, id: "LIST" },
            ]
          : [{ type: "ScheduledPost" as const, id: "LIST" }],
    }),

    // GET SINGLE SCHEDULED POST
    getScheduledPost: builder.query<ScheduledPostResponse, string>({
      query: (id) => ({
        url: `/api/scheduled-posts/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [
        { type: "ScheduledPost", id },
      ],
    }),

    // CREATE SCHEDULED POST
    schedulePost: builder.mutation<
      ScheduledPostResponse,
      SchedulePostRequest
    >({
      query: (data) => ({
        url: "/api/scheduled-posts",
        method: "POST",
        data,
      }),
      invalidatesTags: [
        { type: "ScheduledPost", id: "LIST" },
        "Content",
      ],
    }),

    // UPDATE / RESCHEDULE POST
    updateScheduledPost: builder.mutation<
      ScheduledPostResponse,
      { id: string; data: SchedulePostRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/scheduled-posts/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ScheduledPost", id },
        { type: "ScheduledPost", id: "LIST" },
        "Content",
      ],
    }),

    // CANCEL SCHEDULED POST
    cancelScheduledPost: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/scheduled-posts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "ScheduledPost", id },
        { type: "ScheduledPost", id: "LIST" },
        "Content",
      ],
    }),
  }),
});

// ==============================
// EXPORTED HOOKS
// ==============================

export const {
  useGetScheduledPostsQuery,
  useGetScheduledPostQuery,
  useSchedulePostMutation,
  useUpdateScheduledPostMutation,
  useCancelScheduledPostMutation,
} = scheduledPostApi;
