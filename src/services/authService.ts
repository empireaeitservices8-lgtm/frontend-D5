import { apiRequest } from "@/lib/api";

import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth";

export const authService = {
  async register(payload: RegisterPayload) {
    return apiRequest<{ user: AuthUser }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  async login(payload: LoginPayload) {
    return apiRequest<{ user: AuthUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  async getCurrentUser() {
    return apiRequest<{ user: AuthUser }>(
      "/auth/me",
      {
        method: "GET",
      }
    );
  },

  async logout() {
    return apiRequest<null>(
      "/auth/logout",
      {
        method: "POST",
      }
    );
  },

  async logoutAll() {
    return apiRequest<null>(
      "/auth/logout-all",
      {
        method: "POST",
      }
    );
  },

  async forgotPassword(email: string) {
    return apiRequest<null>(
      "/auth/forgot-password",
      {
        method: "POST",
        body: JSON.stringify({ email }),
      }
    );
  },

  async resetPassword(
    token: string,
    password: string
  ) {
    return apiRequest<null>(
      "/auth/reset-password",
      {
        method: "POST",
        body: JSON.stringify({
          token,
          password,
        }),
      }
    );
  },

  async changePassword(
    currentPassword: string,
    newPassword: string
  ) {
    return apiRequest<null>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  async requestEmailVerification() {
    return apiRequest<null>("/auth/request-verification", {
      method: "POST",
    });
  },

  async verifyEmail(token: string) {
    return apiRequest<null>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  async deactivateAccount(password: string, reason?: string) {
    return apiRequest<null>("/auth/deactivate", {
      method: "POST",
      body: JSON.stringify({ password, reason }),
    });
  },
};