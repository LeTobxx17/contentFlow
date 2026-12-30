
import { createApi, BaseQueryFn } from "@reduxjs/toolkit/query/react";
import axios, { AxiosRequestConfig } from "axios";

import api from "@/lib/axios";

interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig["method"];
  data?: unknown;
  params?: Record<string, unknown>;
}

interface AxiosBaseQueryError {
  status: number | "FETCH_ERROR";
  data: unknown;
}

const axiosBaseQuery: BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  AxiosBaseQueryError
> = async ({ url, method = "GET", data, params }) => {
  try {
    const response = await api({
      url,
      method,
      data,
      params,
    });

    return {
      data: response.data,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return {
        error: {
          status: error.response?.status ?? "FETCH_ERROR",
          data: error.response?.data ?? error.message,
        },
      };
    }

    return {
      error: {
        status: "FETCH_ERROR",
        data: "An unexpected error occurred.",
      },
    };
  }
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: axiosBaseQuery,

  tagTypes: [
    "BrandProfile",
    "BrandVoice",
    "Content",
    "ContentVersion",
    "ContentPillar",
    "Campaign",
    "ContentIdea",
    "ContentTemplate",
    "SEOKeyword",
    "SEOArticleMetadata",
    "ScheduledPost",
    "SocialAccount",
    "AdminUser",
    "AdminActivity",
    "AdminSetting",
     "AdminAIUsage",
    "AIUsage",
    "PublishingHistory",
    "Creator",
"CreatorContentSample",
"CreatorAnalysis",
"CreatorStyleGuide",
  ],

  endpoints: () => ({}),
});
