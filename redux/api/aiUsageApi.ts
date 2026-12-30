
import { baseApi } from "./baseApi";

export interface AIUsage {
  id: string;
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

export const aiUsageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAIUsageHistory: builder.query<AIUsage[], void>({
      query: () => ({
        url: "/api/AI/usage",
        method: "GET",
      }),
      providesTags: ["AIUsage"],
    }),
  }),
});

export const {
  useGetAIUsageHistoryQuery,
} = aiUsageApi;
