/* eslint-disable @typescript-eslint/no-explicit-any */

import { TUser } from "@/types";
import { createSlice } from "@reduxjs/toolkit";

// Auth tokens are httpOnly cookies managed by the backend; only profile data is kept here.
type TInitialState = { user: TUser | null };

const initialState: TInitialState = {
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload?.user ?? state.user;
    },

    logout: (state) => {
      state.user = null;
    },
  },
});

export const selectUser = (state: any) => state.auth.user;

export const { setUser, logout } = authSlice.actions;

export default authSlice.reducer;
