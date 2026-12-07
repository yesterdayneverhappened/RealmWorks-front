"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
  subscribeTokens,
} from "@/shared/api/token-storage";
import { getMe } from "../api/get-me";
import { login } from "../api/login";
import { logout } from "../api/logout";
import { register } from "../api/register";
import type { CurrentUser, LoginPayload, RegisterPayload } from "../types/auth";

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  user: CurrentUser | null;
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    return subscribeTokens(() => {
      if (!getAccessToken() && !getRefreshToken()) {
        setUser(null);
        setStatus("anonymous");
      }
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function restore() {
      if (!getAccessToken() && !getRefreshToken()) {
        if (active) {
          setStatus("anonymous");
        }
        return;
      }

      try {
        const current = await getMe();

        if (!active) {
          return;
        }

        setUser(current);
        setStatus("authenticated");
      } catch {
        if (!active) {
          return;
        }

        clearTokens();
        setUser(null);
        setStatus("anonymous");
      }
    }

    void restore();

    return () => {
      active = false;
    };
  }, []);

  async function signIn(payload: LoginPayload) {
    const tokens = await login(payload);
    setTokens(tokens.accessToken, tokens.refreshToken);

    try {
      const current = await getMe();
      setUser(current);
      setStatus("authenticated");
    } catch (error) {
      clearTokens();
      setUser(null);
      setStatus("anonymous");
      throw error;
    }
  }

  async function signUp(payload: RegisterPayload) {
    await register(payload);
    await signIn({ email: payload.email, password: payload.password });
  }

  async function signOut() {
    const refreshToken = getRefreshToken();
    clearTokens();
    setUser(null);
    setStatus("anonymous");

    if (!refreshToken) {
      return;
    }

    try {
      await logout(refreshToken);
    } catch {
      // The local session is already closed.
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login: signIn,
        register: signUp,
        logout: signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
