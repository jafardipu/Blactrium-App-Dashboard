import { TBusinessVisibility } from "@/types";
import { tagTypes } from "../tagTypes";
import { baseApi } from "./baseApi";

// Deleting a business removes its shops and products; deleting a shop removes its products.
// Both change product lists and dashboard totals, so those caches are invalidated too.
const businessesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminBusinesses: builder.query({
      query: (params) => ({
        url: "/admin/businesses",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.businesses],
    }),
    deleteAdminBusiness: builder.mutation({
      query: (id: string) => ({
        url: `/admin/businesses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        tagTypes.businesses,
        tagTypes.businessVisibility,
        tagTypes.shops,
        tagTypes.products,
        tagTypes.dashboard,
        tagTypes.users,
        tagTypes.user,
      ],
    }),
    // App-wide switch: hide businesses whose owner is inactive (off by default).
    getBusinessVisibility: builder.query<{ data?: TBusinessVisibility }, void>({
      query: () => ({
        url: "/admin/business-visibility",
        method: "GET",
      }),
      providesTags: [tagTypes.businessVisibility],
    }),
    updateBusinessVisibility: builder.mutation<
      { data?: TBusinessVisibility; message?: string },
      { hideInactiveOwners: boolean }
    >({
      query: (body) => ({
        url: "/admin/business-visibility",
        method: "PATCH",
        body,
      }),
      // Every row's "In app" value follows the switch.
      invalidatesTags: [tagTypes.businessVisibility, tagTypes.businesses],
    }),
    getAdminShops: builder.query({
      query: (params) => ({
        url: "/admin/shops",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.shops],
    }),
    deleteAdminShop: builder.mutation({
      query: (id: string) => ({
        url: `/admin/shops/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        tagTypes.shops,
        tagTypes.businesses,
        tagTypes.products,
        tagTypes.dashboard,
      ],
    }),
  }),
});

export const {
  useGetAdminBusinessesQuery,
  useDeleteAdminBusinessMutation,
  useGetBusinessVisibilityQuery,
  useUpdateBusinessVisibilityMutation,
  useGetAdminShopsQuery,
  useDeleteAdminShopMutation,
} = businessesApi;
