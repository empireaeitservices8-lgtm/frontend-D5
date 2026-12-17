"use client";

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  type ReactNode,
} from "react";

import { authService } from "@/services/authService";
import { ApiError } from "@/lib/api";

import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  sessionError: string | null;
  isAuthenticated: boolean;

  login: (
    payload: LoginPayload
  ) => Promise<AuthUser>;

  register: (
    payload: RegisterPayload
  ) => Promise<AuthUser>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [sessionError, setSessionError] =
    useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      setLoading(true);
      setSessionError(null);

      const response =
        await authService.getCurrentUser();

      setUser(response.data.user);
    } catch (error) {
      setUser(null);

      if (
        !(error instanceof ApiError) ||
        error.status !== 401
      ) {
        setSessionError(
          error instanceof Error
            ? error.message
            : "Unable to verify your session."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const response = await authService.getCurrentUser();

        if (active) {
          setUser(response.data.user);
          setSessionError(null);
        }
      } catch (error) {
        if (!active) return;

        setUser(null);

        if (
          !(error instanceof ApiError) ||
          error.status !== 401
        ) {
          setSessionError(
            error instanceof Error
              ? error.message
              : "Unable to verify your session."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void verifySession();

    return () => {
      active = false;
    };
  }, []);

  const login = async (
    payload: LoginPayload
  ): Promise<AuthUser> => {
    const response =
      await authService.login(payload);

    setUser(response.data.user);
    setSessionError(null);

    return response.data.user;
  };

  const register = async (
    payload: RegisterPayload
  ): Promise<AuthUser> => {
    const response =
      await authService.register(payload);

    setUser(response.data.user);
    setSessionError(null);

    return response.data.user;
  };

  const logout = async () => {
    await authService.logout();

    setUser(null);
    setSessionError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}