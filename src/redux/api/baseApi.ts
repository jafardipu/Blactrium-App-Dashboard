import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { logout } from "../features/authSlice";
import { tagTypesList } from "../tagTypes";
import { redirectToExpiredLogin, refreshSession } from "@/utils/authSession";

// The admin session lives in httpOnly cookies sent via `credentials: "include"`.
// Only the password-recovery flow authenticates with a bearer token.
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    const recoveryToken =
      sessionStorage.getItem("otpToken") ||
      sessionStorage.getItem("forgotPasswordToken");

    if (recoveryToken) {
      headers.set("authorization", `Bearer ${recoveryToken}`);
    }

    return headers;
  },
});

const SKIP_REFRESH = ["/admin/auth/login", "/admin/auth/refresh", "/auth/recover"];

const shouldSkipRefresh = (args: string | FetchArgs) => {
  const url = typeof args === "string" ? args : args.url;
  return SKIP_REFRESH.some((path) => url.includes(path));
};

// 401 = access token missing/expired: refresh once and retry.
// Only a rejected refresh ends the session; 403 and network errors never log the admin out.
const baseQueryWithRefresh: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status !== 401 || shouldSkipRefresh(args)) {
    return result;
  }

  const outcome = await refreshSession();

  if (outcome === "refreshed") {
    result = await baseQuery(args, api, extraOptions);
  } else if (outcome === "expired") {
    api.dispatch(logout());
    redirectToExpiredLogin();
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: baseQueryWithRefresh,
  tagTypes: tagTypesList,
  endpoints: () => ({}),
});
