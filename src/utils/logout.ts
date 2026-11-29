import { clearAuthCookiesAction } from "@/actions/auth";
import { AppDispatch, persistor } from "@/redux/store";
import { logout } from "@/redux/features/authSlice";
import { baseApi } from "@/redux/api/baseApi";

export const performLogout = async (dispatch: AppDispatch) => {
  // Revoke the tokens on the backend (best effort).
  await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/auth/logout`, {
    method: "POST",
    credentials: "include",
  }).catch(() => undefined);

  // httpOnly cookies can only be removed server-side.
  await clearAuthCookiesAction();

  dispatch(logout());
  dispatch(baseApi.util.resetApiState());

  sessionStorage.removeItem("otpToken");
  sessionStorage.removeItem("forgotPasswordToken");
  localStorage.removeItem("activeNav");

  try {
    await persistor.purge();
  } catch {
    // ignore persist purge errors
  }
};
