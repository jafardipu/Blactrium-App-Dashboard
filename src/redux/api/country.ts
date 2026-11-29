import { TCountry, TCountryAudience, TCountryListMeta } from "@/types";
import { tagTypes } from "../tagTypes";
import { baseApi } from "./baseApi";

export type TCountryListArgs = {
  audience: TCountryAudience;
  page: number;
  limit: number;
  search?: string;
  /** Omit for all countries. */
  enabled?: boolean;
};

type TCountryListResponse = {
  message?: string;
  data: TCountry[];
  meta: TCountryListMeta;
};

const audienceField = (audience: TCountryAudience) =>
  audience === "user" ? "enabledForUsers" : "enabledForBusinessOwners";

// Countries are enabled per audience. Never use the old global
// PATCH /admin/country/:id/status here: it switches a country off for both audiences.
const countryApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminCountries: build.query<TCountryListResponse, TCountryListArgs>({
      query: (params) => ({
        url: "/admin/country",
        method: "GET",
        params,
      }),
      providesTags: [tagTypes.countries],
    }),

    // `listArgs` identifies the cached list page to update optimistically.
    updateCountryAudience: build.mutation<
      { message?: string; data: TCountry },
      {
        id: string;
        audience: TCountryAudience;
        enabled: boolean;
        listArgs: TCountryListArgs;
      }
    >({
      query: ({ id, audience, enabled }) => ({
        url: `/admin/country/${id}/audience`,
        method: "PATCH",
        body: { audience, enabled },
      }),
      async onQueryStarted(
        { id, audience, enabled, listArgs },
        { dispatch, queryFulfilled },
      ) {
        const patch = dispatch(
          countryApi.util.updateQueryData("getAdminCountries", listArgs, (draft) => {
            const country = draft.data?.find((item) => item._id === id);
            if (country) {
              country.enabled = enabled;
              country[audienceField(audience)] = enabled;
            }
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      // Refetch after success so meta.counts stay accurate.
      invalidatesTags: (_result, error) => (error ? [] : [tagTypes.countries]),
    }),

    bulkUpdateCountryAudience: build.mutation<
      {
        message?: string;
        data: {
          audience: TCountryAudience;
          enabled: boolean;
          matched: number;
          modified: number;
        };
      },
      { audience: TCountryAudience; enabled: boolean; countryIds: string[] }
    >({
      query: (body) => ({
        url: "/admin/country/audience/bulk",
        method: "PATCH",
        body,
      }),
      invalidatesTags: [tagTypes.countries],
    }),
  }),
});

export const {
  useGetAdminCountriesQuery,
  useUpdateCountryAudienceMutation,
  useBulkUpdateCountryAudienceMutation,
} = countryApi;
