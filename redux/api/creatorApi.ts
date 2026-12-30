
import { baseApi } from "./baseApi";

// ==========================================
// CREATOR TYPES
// ==========================================

export interface CreatorRequest {
  displayName: string;
  platform: string;
  username: string;
  profileUrl: string;
  bio?: string | null;
  niche?: string | null;
  followerCount?: number | null;
}

export interface CreatorResponse {
  id: string;
  displayName: string;
  platform: string;
  username: string;
  profileUrl: string;
  bio?: string | null;
  niche?: string | null;
  followerCount?: number | null;
  lastResearchedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatorWatchlistRequest {
  notes?: string | null;
}

export interface CreatorWatchlistResponse {
  id: string;
  creatorId: string;
  displayName: string;
  platform: string;
  username: string;
  profileUrl: string;
  bio?: string | null;
  niche?: string | null;
  followerCount?: number | null;
  notes?: string | null;
  isActive: boolean;
  addedAt: string;
}

// ==========================================
// CREATOR API
// ==========================================

export const creatorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // GET ALL CREATORS
    getCreators: builder.query<
      CreatorResponse[],
      { platform?: string; niche?: string } | void
    >({
      query: (params) => ({
        url: "/api/creators",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Creator"],
    }),

    // GET CREATOR BY ID
    getCreatorById: builder.query<CreatorResponse, string>({
      query: (id) => ({
        url: `/api/creators/${id}`,
        method: "GET",
      }),
      providesTags: ["Creator"],
    }),

    // CREATE CREATOR
    createCreator: builder.mutation<
      CreatorResponse,
      CreatorRequest
    >({
      query: (data) => ({
        url: "/api/creators",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Creator"],
    }),

    // UPDATE CREATOR
    updateCreator: builder.mutation<
      CreatorResponse,
      { id: string; data: CreatorRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/creators/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Creator"],
    }),

    // DELETE CREATOR
    deleteCreator: builder.mutation<
      { message: string },
      string
    >({
      query: (id) => ({
        url: `/api/creators/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        "Creator",
        "CreatorContentSample",
        "CreatorAnalysis",
        "CreatorStyleGuide",
      ],
    }),

    // GET WATCHLIST
    getCreatorWatchlist: builder.query<
      CreatorWatchlistResponse[],
      void
    >({
      query: () => ({
        url: "/api/creators/watchlist",
        method: "GET",
      }),
      providesTags: ["Creator"],
    }),

    // ADD CREATOR TO WATCHLIST
    addToCreatorWatchlist: builder.mutation<
      { message: string },
      {
        creatorId: string;
        data: CreatorWatchlistRequest;
      }
    >({
      query: ({ creatorId, data }) => ({
        url: `/api/creators/watchlist/${creatorId}`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Creator"],
    }),

    // UPDATE WATCHLIST ENTRY
    updateCreatorWatchlist: builder.mutation<
      { message: string },
      {
        id: string;
        data: CreatorWatchlistRequest;
      }
    >({
      query: ({ id, data }) => ({
        url: `/api/creators/watchlist/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Creator"],
    }),

    // UPDATE WATCHLIST STATUS
    updateCreatorWatchlistStatus: builder.mutation<
      { message: string },
      {
        id: string;
        isActive: boolean;
      }
    >({
      query: ({ id, isActive }) => ({
        url: `/api/creators/watchlist/${id}/status`,
        method: "PATCH",
        params: { isActive },
      }),
      invalidatesTags: ["Creator"],
    }),

    // REMOVE FROM WATCHLIST
    removeFromCreatorWatchlist: builder.mutation<
      { message: string },
      string
    >({
      query: (id) => ({
        url: `/api/creators/watchlist/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Creator"],
    }),

  }),
});

// ==========================================
// GENERATED HOOKS
// ==========================================

export const {
  useGetCreatorsQuery,
  useGetCreatorByIdQuery,
  useCreateCreatorMutation,
  useUpdateCreatorMutation,
  useDeleteCreatorMutation,
  useGetCreatorWatchlistQuery,
  useAddToCreatorWatchlistMutation,
  useUpdateCreatorWatchlistMutation,
  useUpdateCreatorWatchlistStatusMutation,
  useRemoveFromCreatorWatchlistMutation,
} = creatorApi;
