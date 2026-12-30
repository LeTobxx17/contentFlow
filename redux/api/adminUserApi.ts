import { baseApi } from "./baseApi";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalContents: number;
  totalCampaigns: number;
  totalIdeas: number;
}

export interface UpdateAdminUserRequest {
  fullName: string;
}

export interface UpdateAdminUserRoleRequest {
  role: number;
}

export interface AdminUserMessage {
  message: string;
}

export const adminUserApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all registered users
    getAdminUsers: builder.query<AdminUser[], void>({
      query: () => ({
        url: "/admin/users",
        method: "GET",
      }),
      providesTags: ["AdminUser"],
    }),

    // Get a single user
    getAdminUser: builder.query<AdminUser, string>({
      query: (userId) => ({
        url: `/admin/users/${userId}`,
        method: "GET",
      }),
      providesTags: ["AdminUser"],
    }),

    // Update user's full name
    updateAdminUser: builder.mutation<
      AdminUser,
      { userId: string; request: UpdateAdminUserRequest }
    >({
      query: ({ userId, request }) => ({
        url: `/admin/users/${userId}`,
        method: "PUT",
        data: request,
      }),
      invalidatesTags: ["AdminUser"],
    }),

    // Update user's role
    updateAdminUserRole: builder.mutation<
      AdminUser,
      { userId: string; request: UpdateAdminUserRoleRequest }
    >({
      query: ({ userId, request }) => ({
        url: `/admin/users/${userId}/role`,
        method: "PUT",
        data: request,
      }),
      invalidatesTags: ["AdminUser"],
    }),

    // Activate or deactivate a user
    updateAdminUserStatus: builder.mutation<
      AdminUserMessage,
      { userId: string; isActive: boolean }
    >({
      query: ({ userId, isActive }) => ({
        url: `/admin/users/${userId}/status?isActive=${isActive}`,
        method: "PUT",
      }),
      invalidatesTags: ["AdminUser"],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useGetAdminUserQuery,
  useUpdateAdminUserMutation,
  useUpdateAdminUserRoleMutation,
  useUpdateAdminUserStatusMutation,
} = adminUserApi;