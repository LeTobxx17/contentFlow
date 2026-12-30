
import { baseApi } from "./baseApi";

export interface AdminActivity {
  id: string;
  adminUserId: string;
  adminName: string;
  action: string;
  description: string | null;
  entityType: string | null;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export const adminActivityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all admin activities
    getAdminActivities: builder.query<AdminActivity[], void>({
      query: () => ({
        url: "/api/admin/activities",
        method: "GET",
      }),
      providesTags: ["AdminActivity"],
    }),

    // Get activities for a specific administrator
    getAdminActivitiesByUser: builder.query<AdminActivity[], string>({
      query: (adminUserId) => ({
        url: `/api/admin/activities/admin/${adminUserId}`,
        method: "GET",
      }),
      providesTags: ["AdminActivity"],
    }),
  }),
});

export const {
  useGetAdminActivitiesQuery,
  useGetAdminActivitiesByUserQuery,
} = adminActivityApi;
