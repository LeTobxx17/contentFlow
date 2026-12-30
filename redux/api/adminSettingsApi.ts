
import { baseApi } from "./baseApi";

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description: string | null;
  updatedAt: string;
  updatedByUserId: string | null;
}

export interface SystemSettingRequest {
  key: string;
  value: string;
  description: string | null;
}

export const adminSettingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all settings
    getAdminSettings: builder.query<SystemSetting[], void>({
      query: () => ({
        url: "/api/admin/settings",
        method: "GET",
      }),
      providesTags: ["AdminSetting"],
    }),

    // Get one setting
    getAdminSetting: builder.query<SystemSetting, string>({
      query: (id) => ({
        url: `/api/admin/settings/${id}`,
        method: "GET",
      }),
      providesTags: ["AdminSetting"],
    }),

    // Create setting
    createAdminSetting: builder.mutation<
      SystemSetting,
      SystemSettingRequest
    >({
      query: (data) => ({
        url: "/api/admin/settings",
        method: "POST",
        data,
      }),
      invalidatesTags: ["AdminSetting"],
    }),

    // Update setting
    updateAdminSetting: builder.mutation<
      SystemSetting,
      { id: string; data: SystemSettingRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/admin/settings/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["AdminSetting"],
    }),

    // Delete setting
    deleteAdminSetting: builder.mutation<
      { message: string },
      string
    >({
      query: (id) => ({
        url: `/api/admin/settings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminSetting"],
    }),
  }),
});

export const {
  useGetAdminSettingsQuery,
  useGetAdminSettingQuery,
  useCreateAdminSettingMutation,
  useUpdateAdminSettingMutation,
  useDeleteAdminSettingMutation,
} = adminSettingsApi;
