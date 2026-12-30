
import { baseApi } from "./baseApi";

export interface AdminAIUsage {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  userIsActive: boolean;
  contentId: string | null;
  model: string;
  taskType: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost: number;
  isSuccessful: boolean;
  errorMessage: string | null;
  createdAt: string;
}

export const adminAIUsageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAIUsage: builder.query<AdminAIUsage[], void>({
      query: () => ({
        url: "/api/admin/ai-usage",
        method: "GET",
      }),
      providesTags: ["AdminAIUsage"],
    }),
  }),
});

export const {
  useGetAdminAIUsageQuery,
} = adminAIUsageApi;
