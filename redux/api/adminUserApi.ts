
import { baseApi } from "./baseApi";

// ==========================================
// TYPES
// ==========================================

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

// ==========================================
// ADMIN USER API
// ==========================================

export const adminUserApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ======================================
    // GET ALL REGISTERED USERS
    // GET /api/admin/users
    // ======================================

    getAdminUsers: builder.query<AdminUser[], void>({
      query: () => ({
        url: "/api/admin/users",
        method: "GET",
      }),
      providesTags: ["AdminUser"],
    }),

    // ======================================
    // GET SINGLE USER
    // GET /api/admin/users/{userId}
    // ======================================

    getAdminUser: builder.query<AdminUser, string>({
      query: (userId) => ({
        url: `/api/admin/users/${userId}`,
        method: "GET",
      }),
      providesTags: ["AdminUser"],
    }),

    // ======================================
    // UPDATE USER DETAILS
    // PUT /api/admin/users/{userId}
    // ======================================

    updateAdminUser: builder.mutation<
      AdminUser,
      {
        userId: string;
        request: UpdateAdminUserRequest;
      }
    >({
      query: ({ userId, request }) => ({
        url: `/api/admin/users/${userId}`,
        method: "PUT",
        data: request,
      }),
      invalidatesTags: ["AdminUser"],
    }),

    // ======================================
    // UPDATE USER ROLE
    // PUT /api/admin/users/{userId}/role
    // ======================================

    updateAdminUserRole: builder.mutation<
      AdminUser,
      {
        userId: string;
        request: UpdateAdminUserRoleRequest;
      }
    >({
      query: ({ userId, request }) => ({
        url: `/api/admin/users/${userId}/role`,
        method: "PUT",
        data: request,
      }),
      invalidatesTags: ["AdminUser"],
    }),

    // ======================================
    // ACTIVATE / DEACTIVATE USER
    // PUT /api/admin/users/{userId}/status
    // ======================================

    updateAdminUserStatus: builder.mutation<
      AdminUserMessage,
      {
        userId: string;
        isActive: boolean;
      }
    >({
      query: ({ userId, isActive }) => ({
        url: `/api/admin/users/${userId}/status`,
        method: "PUT",
        params: { isActive },
      }),
      invalidatesTags: ["AdminUser"],
    }),

  }),
});

// ==========================================
// GENERATED HOOKS
// ==========================================

export const {
  useGetAdminUsersQuery,
  useGetAdminUserQuery,
  useUpdateAdminUserMutation,
  useUpdateAdminUserRoleMutation,
  useUpdateAdminUserStatusMutation,
} = adminUserApi;
