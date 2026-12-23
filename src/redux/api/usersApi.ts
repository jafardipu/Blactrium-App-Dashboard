import { tagTypes } from "../tagTypes";
import { baseApi } from "./baseApi";

const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: (params) => ({
        url: "/admin/users",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.users],
    }),
    getUserById: builder.query({
      query: (id: string) => ({
        url: `/admin/users/${id}`,
        method: "GET",
      }),
      providesTags: [tagTypes.user],
    }),
    // Accounts deactivated because their subscription expired.
    getExpiredSubscriptionAccounts: builder.query({
      query: (params) => ({
        url: "/admin/subscriptions/expired",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.users],
    }),
    updateUserStatus: builder.mutation({
      query: ({ id, status }: { id: string; status: "blocked" | "active" }) => ({
        url: `/admin/users/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: [tagTypes.users, tagTypes.user, tagTypes.dashboard],
    }),
    // Re-read this account's subscription from RevenueCat now, instead of
    // waiting for a webhook. Its status can change everywhere: user lists,
    // the Deactivated tab, dashboard counts and business visibility.
    refreshUserSubscription: builder.mutation<{ message?: string }, string>({
      query: (id) => ({
        url: `/admin/users/${id}/subscription/refresh`,
        method: "POST",
      }),
      invalidatesTags: [
        tagTypes.users,
        tagTypes.user,
        tagTypes.dashboard,
        tagTypes.businesses,
        tagTypes.businessVisibility,
      ],
    }),
    deleteUser: builder.mutation({
      query: (id: string) => ({
        url: `/admin/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.users, tagTypes.user, tagTypes.dashboard],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useGetExpiredSubscriptionAccountsQuery,
  useUpdateUserStatusMutation,
  useRefreshUserSubscriptionMutation,
  useDeleteUserMutation,
} = usersApi;
