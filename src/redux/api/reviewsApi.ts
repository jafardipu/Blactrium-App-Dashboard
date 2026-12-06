import { tagTypes } from "../tagTypes";
import { baseApi } from "./baseApi";

const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminReviews: builder.query({
      query: (params) => ({
        url: "/admin/reviews",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.reviews],
    }),
    // Also removes replies and resolves any reports on the review.
    deleteAdminReview: builder.mutation({
      query: (id: string) => ({
        url: `/admin/reviews/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [tagTypes.reviews, tagTypes.reports, tagTypes.products],
    }),
  }),
});

export const { useGetAdminReviewsQuery, useDeleteAdminReviewMutation } = reviewsApi;
