// Set by the backend as httpOnly cookies on admin login/refresh.
// They are sent automatically with `credentials: "include"` and cannot be read from client JS.
export const ACCESS_TOKEN_COOKIE = "accesstoken";
export const REFRESH_TOKEN_COOKIE = "refreshtoken";
