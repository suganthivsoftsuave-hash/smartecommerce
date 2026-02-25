import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/auth";

type AuthState = {
  user: User | null;
  accessToken: string | null;
};

type CredentialsPayload = {
  user: User;
  accessToken: string;
};

const AUTH_STORAGE_KEY = "smartecommerce_auth";

const loadInitialAuthState = (): AuthState => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return { user: null, accessToken: null };
  }

  try {
    const parsed = JSON.parse(raw) as AuthState;
    return {
      user: parsed.user ?? null,
      accessToken: parsed.accessToken ?? null,
    };
  } catch {
    return { user: null, accessToken: null };
  }
};

const persistAuthState = (state: AuthState) => {
  if (!state.accessToken || !state.user) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
};

const initialState: AuthState = loadInitialAuthState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<CredentialsPayload>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      persistAuthState(state);
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      persistAuthState(state);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      persistAuthState(state);
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;

export default authSlice.reducer;
