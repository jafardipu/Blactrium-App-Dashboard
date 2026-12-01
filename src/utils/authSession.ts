const REFRESH_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/auth/refresh`;

/**
 * - refreshed: backend issued a new access-token cookie
 * - expired:   backend rejected the refresh token (401/403), the session is over
 * - failed:    network/server error, the session may still be valid
 */
export type RefreshOutcome = "refreshed" | "expired" | "failed";

let inFlight: Promise<RefreshOutcome> | null = null;

// Concurrent 401s share a single refresh request.
export const refreshSession = (): Promise<RefreshOutcome> => {
  if (!inFlight) {
    inFlight = fetch(REFRESH_URL, { method: "POST", credentials: "include" })
      .then((res): RefreshOutcome => {
        if (res.ok) return "refreshed";
        return res.status === 401 || res.status === 403 ? "expired" : "failed";
      })
      .catch((): RefreshOutcome => "failed")
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
};

// The middleware clears the auth cookies when it sees this flag, then shows the login page.
export const redirectToExpiredLogin = () => {
  window.location.replace("/login?session=expired");
};

// For plain fetch calls outside RTK Query (uploads, file downloads): one refresh + retry on 401.
export const fetchWithSession = async (url: string, init: RequestInit = {}) => {
  const request = () => fetch(url, { ...init, credentials: "include" });

  const res = await request();
  if (res.status !== 401) return res;

  const outcome = await refreshSession();
  if (outcome === "refreshed") return request();
  if (outcome === "expired") redirectToExpiredLogin();
  return res;
};
