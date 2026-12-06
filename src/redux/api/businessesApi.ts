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
        tagTypes.shops,
        tagTypes.products,
        tagTypes.dashboard,
        tagTypes.users,
        tagTypes.user,
      ],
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
  useGetAdminShopsQuery,
  useDeleteAdminShopMutation,
} = businessesApi;
