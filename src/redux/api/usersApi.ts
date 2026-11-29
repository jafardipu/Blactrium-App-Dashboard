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
    // Accounts whose subscription expired (account itself stays active).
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
  useDeleteUserMutation,
} = usersApi;
