import { apiRequest } from "@/lib/api";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreference {
  applicationUpdates: boolean;
  interviewAlerts: boolean;
  jobInvitations: boolean;
  messages: boolean;
  networkUpdates: boolean;
  eventCourseUpdates: boolean;
  marketingEmails: boolean;
}

export const notificationService = {
  async listNotifications(
    params: { unreadOnly?: boolean; page?: number; limit?: number } = {}
  ) {
    const query = new URLSearchParams();
    if (params.unreadOnly) query.set("unreadOnly", "true");
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();

    const res = await apiRequest<{
      items: NotificationItem[];
      total: number;
      unreadCount: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/notifications${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getUnreadCount() {
    const res = await apiRequest<{ unreadCount: number }>(
      "/notifications/unread-count"
    );
    return res.data.unreadCount;
  },

  async markAsRead(id: string) {
    const res = await apiRequest<NotificationItem>(
      `/notifications/${encodeURIComponent(id)}/read`,
      { method: "PATCH" }
    );
    return res.data;
  },

  async markAllAsRead() {
    const res = await apiRequest<{ updatedCount: number }>(
      "/notifications/read-all",
      { method: "PATCH" }
    );
    return res.data;
  },

  async getPreferences() {
    const res = await apiRequest<NotificationPreference>(
      "/notifications/preferences"
    );
    return res.data;
  },

  async updatePreferences(payload: Partial<NotificationPreference>) {
    const res = await apiRequest<NotificationPreference>(
      "/notifications/preferences",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },
};

