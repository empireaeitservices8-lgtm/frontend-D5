import { API_URL, apiDownloadBlob, apiRequest } from "@/lib/api";

export const adminService = {
  async getOverview() {
    const res = await apiRequest<{
      stats: Record<string, number>;
      monthlyRevenueChart?: Array<{
        month: string;
        label: string;
        revenue: number;
        count: number;
      }>;
      recentActivity: Array<{
        id: string;
        action: string;
        entityType: string;
        entityId: string | null;
        actorName: string;
        actorRole: string;
        createdAt: string;
      }>;
    }>("/admin/overview");
    return res.data;
  },

  async listUsers(
    params: {
      role?: string;
      status?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        fullName: string;
        email: string;
        phone: string | null;
        role: string;
        status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
        isVerified: boolean;
        createdAt: string;
        jobSeekerProfile?: {
          designation: string | null;
          specialty: string | null;
          verificationStatus: string;
        } | null;
        employerProfile?: {
          organizationName: string;
          organizationType: string;
          verificationStatus: string;
        } | null;
      }>;
      total: number;
      totalPages: number;
    }>(`/admin/users${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getUserDetails(id: string) {
    const res = await apiRequest<{
      id: string;
      fullName: string;
      email: string;
      phone: string | null;
      role: string;
      status: string;
      isVerified: boolean;
      emailVerified: boolean;
      lastLoginAt: string | null;
      createdAt: string;
      adminProfile?: {
        id: string;
        designation: string;
      } | null;
    }>(`/admin/users/${encodeURIComponent(id)}`);
    return res.data;
  },

  async updateUserStatus(id: string, status: "ACTIVE" | "INACTIVE" | "SUSPENDED", reason?: string) {
    const res = await apiRequest<unknown>(
      `/admin/users/${encodeURIComponent(id)}/status`,
      { method: "PATCH", body: JSON.stringify({ status, reason }) }
    );
    return res.data;
  },

  async listJobs(params: { status?: string; search?: string; page?: number } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        title: string;
        specialty: string;
        department: string | null;
        description: string;
        jobType: string;
        workMode: string;
        vacancies: number;
        city: string;
        state: string;
        status: string;
        isFeatured: boolean;
        isUrgent: boolean;
        submittedAt: string | null;
        reviewedAt: string | null;
        rejectionReason: string | null;
        approvalType: "INITIAL" | "MATERIAL_EDIT" | null;
        applicationsCount: number;
        createdAt: string;
        employer: {
          id: string;
          organizationName: string;
          verificationStatus: string;
          city: string;
          state: string;
        };
      }>;
      total: number;
      pendingApprovalCount: number;
      totalPages: number;
    }>(`/admin/jobs${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async approveJob(id: string, reason?: string) {
    const res = await apiRequest<unknown>(
      `/admin/jobs/${encodeURIComponent(id)}/approve`,
      { method: "POST", body: JSON.stringify(reason ? { reason } : {}) }
    );
    return res.data;
  },

  async rejectJob(id: string, reason: string) {
    const res = await apiRequest<unknown>(
      `/admin/jobs/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) }
    );
    return res.data;
  },

  async getJobModerationLogs(id: string) {
    const res = await apiRequest<
      Array<{
        id: string;
        jobId: string;
        action: string;
        previousStatus: string | null;
        newStatus: string | null;
        reason: string;
        createdAt: string;
        admin?: { fullName: string; email: string } | null;
      }>
    >(`/admin/jobs/${encodeURIComponent(id)}/moderation-logs`);
    return res.data;
  },

  async moderateJob(
    id: string,
    payload: { status?: string; isFeatured?: boolean; reason: string }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/jobs/${encodeURIComponent(id)}/moderate`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listApplications(params: { status?: string; page?: number } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        status: string;
        appliedAt: string;
        job: { title: string; employer: { organizationName: string } };
        jobSeeker: {
          designation: string | null;
          user: { fullName: string; email: string };
        };
      }>;
      total: number;
      totalPages: number;
    }>(`/admin/applications${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async listCredentialQueue(params: { status?: string; search?: string } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        type: string;
        title: string;
        issuingAuthority: string;
        registrationNumber: string;
        fileName: string;
        mimeType?: string;
        status: string;
        rejectionReason?: string;
        submittedAt: string;
        jobSeeker: {
          fullName: string;
          email: string;
          designation: string;
          specialty: string;
        };
      }>;
      total: number;
    }>(`/admin/credentials${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async reviewCredential(
    id: string,
    payload: { status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED"; rejectionReason?: string }
  ) {
    await apiRequest<unknown>(
      `/admin/credentials/${encodeURIComponent(id)}/review`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
  },

  async downloadCredential(id: string, options?: { preview?: boolean }) {
    const qs = options?.preview ? "?preview=true" : "";
    return apiDownloadBlob(
      `/admin/credentials/${encodeURIComponent(id)}/download${qs}`,
      "Unable to download document"
    );
  },

  async listEmployerVerifications(params: { status?: string; search?: string } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        documentType: string;
        title: string;
        registrationNumber: string;
        fileName: string;
        mimeType?: string;
        status: string;
        rejectionReason?: string;
        submittedAt: string;
        employer: {
          organizationName: string;
          organizationType: string;
          contactName: string;
          email: string;
          location: string;
        };
      }>;
      total: number;
    }>(`/admin/employer-verifications${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async reviewEmployerVerification(
    id: string,
    payload: { status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED"; rejectionReason?: string }
  ) {
    await apiRequest<unknown>(
      `/admin/employer-verifications/${encodeURIComponent(id)}/review`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
  },

  async downloadEmployerDoc(id: string, options?: { preview?: boolean }) {
    const qs = options?.preview ? "?preview=true" : "";
    return apiDownloadBlob(
      `/admin/employer-verifications/${encodeURIComponent(id)}/download${qs}`,
      "Unable to download document"
    );
  },

  async listCategories(kind?: string) {
    const res = await apiRequest<
      Array<{ id: string; kind: string; name: string; slug: string; isActive: boolean; sortOrder: number }>
    >(`/admin/categories${kind ? `?kind=${encodeURIComponent(kind)}` : ""}`);
    return res.data;
  },

  async createCategory(payload: { kind: string; name: string; sortOrder?: number }) {
    const res = await apiRequest<unknown>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteCategory(id: string) {
    await apiRequest<null>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async listEvents() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/events");
    return res.data;
  },

  async createEvent(payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>("/admin/events", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateEvent(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listEventRegistrations(eventId: string) {
    const res = await apiRequest<Array<Record<string, unknown>>>(
      `/admin/events/${encodeURIComponent(eventId)}/registrations`
    );
    return res.data;
  },

  async approveEvent(id: string, body: { isFeatured?: boolean } = {}) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}/approve`,
      { method: "POST", body: JSON.stringify(body) }
    );
    return res.data;
  },

  async rejectEvent(id: string, reason: string) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) }
    );
    return res.data;
  },

  async cancelEvent(id: string, reason?: string) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}/cancel`,
      { method: "POST", body: JSON.stringify({ reason }) }
    );
    return res.data;
  },

  async archiveEvent(id: string) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(id)}/archive`,
      { method: "POST" }
    );
    return res.data;
  },

  async markEventRegistrationAttended(eventId: string, registrationId: string) {
    const res = await apiRequest<unknown>(
      `/admin/events/${encodeURIComponent(eventId)}/registrations/${encodeURIComponent(registrationId)}/attend`,
      { method: "PATCH" }
    );
    return res.data;
  },

  async sendUpcomingEventReminders() {
    const res = await apiRequest<{ eventsScanned: number; remindersSent: number }>(
      "/admin/events/send-reminders",
      { method: "POST" }
    );
    return res.data;
  },

  async listCourses() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/courses");
    return res.data;
  },

  async createCourse(payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>("/admin/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateCourse(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>(
      `/admin/courses/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async approveCourse(id: string, body: { isFeatured?: boolean } = {}) {
    const res = await apiRequest<unknown>(
      `/admin/courses/${encodeURIComponent(id)}/approve`,
      { method: "POST", body: JSON.stringify(body) }
    );
    return res.data;
  },

  async rejectCourse(id: string, reason: string) {
    const res = await apiRequest<unknown>(
      `/admin/courses/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) }
    );
    return res.data;
  },

  async completeCourseEnrollment(enrollmentId: string) {
    const res = await apiRequest<unknown>(
      `/admin/course-enrollments/${encodeURIComponent(enrollmentId)}/complete`,
      { method: "PATCH" }
    );
    return res.data;
  },

  async listNews() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/news");
    return res.data;
  },

  async createNews(payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>("/admin/news", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateNews(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>(
      `/admin/news/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async approveNews(
    id: string,
    payload: { scheduledAt?: string | null; isFeatured?: boolean; isPinned?: boolean } = {}
  ) {
    const res = await apiRequest<unknown>(
      `/admin/news/${encodeURIComponent(id)}/approve`,
      { method: "POST", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async rejectNews(id: string, reason: string) {
    const res = await apiRequest<unknown>(
      `/admin/news/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) }
    );
    return res.data;
  },

  async listPlans() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/plans");
    return res.data;
  },

  async createPlan(payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>("/admin/plans", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updatePlan(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>(
      `/admin/plans/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listSubscriptions() {
    const res = await apiRequest<Array<Record<string, unknown>>>(
      "/admin/subscriptions"
    );
    return res.data;
  },

  async updateSubscriptionStatus(
    id: string,
    payload: { status: "CANCELLED" | "REVOKED"; reason?: string }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/subscriptions/${encodeURIComponent(id)}/status`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listPayments() {
    const res = await apiRequest<Array<Record<string, unknown>>>(
      "/admin/payments"
    );
    return res.data;
  },

  async listTickets(params: { status?: string; search?: string } = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
    }>(`/admin/tickets${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async replyTicket(id: string, message: string) {
    const res = await apiRequest<unknown>(
      `/admin/tickets/${encodeURIComponent(id)}/messages`,
      { method: "POST", body: JSON.stringify({ message }) }
    );
    return res.data;
  },

  async updateTicket(id: string, payload: { status?: string; priority?: string }) {
    const res = await apiRequest<unknown>(
      `/admin/tickets/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listContent() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/content");
    return res.data;
  },

  async saveContent(payload: Record<string, unknown>) {
    const res = await apiRequest<unknown>("/admin/content", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async listSettings() {
    const res = await apiRequest<Array<Record<string, unknown>>>("/admin/settings");
    return res.data;
  },

  async saveSetting(payload: { key: string; value: string; description?: string }) {
    const res = await apiRequest<unknown>("/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async listAuditLogs(
    params: { entityType?: string; search?: string; page?: number } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        action: string;
        entityType: string;
        entityId: string | null;
        metadata: Record<string, unknown> | null;
        createdAt: string;
        actor: {
          fullName: string;
          email: string;
          role: string;
        } | null;
      }>;
      total: number;
      totalPages: number;
    }>(`/admin/audit-logs${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getReports(params: { from?: string; to?: string } = {}) {
    const query = new URLSearchParams();
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    const qs = query.toString();
    const res = await apiRequest<{
      usersByRole: Record<string, number>;
      jobsByStatus: Record<string, number>;
      applicationsByStatus: Record<string, number>;
      verificationsByStatus: Record<string, number>;
      subscriptionsByStatus: Record<string, number>;
      confirmedPayments: { count: number; totalAmount: number };
    }>(`/admin/reports${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  getReportCsvUrl(params: { from?: string; to?: string } = {}) {
    const query = new URLSearchParams({ format: "csv" });
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    return `${API_URL}/admin/reports?${query.toString()}`;
  },

  async listReviews(params: { status?: string; page?: number } = {}) {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        jobSeekerId: string;
        candidateName: string;
        employerName: string;
        rating: number;
        comment: string;
        status: string;
        moderationReason?: string;
        openReportsCount: number;
        createdAt: string;
      }>;
      total: number;
      totalPages: number;
    }>(`/admin/reviews${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async moderateReview(
    reviewId: string,
    payload: { status: "PUBLISHED" | "HIDDEN" | "REMOVED"; moderationReason?: string }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/reviews/${encodeURIComponent(reviewId)}/moderate`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async resolveReviewReport(
    reportId: string,
    payload: {
      status: "DISMISSED" | "ACTION_TAKEN";
      adminNotes?: string;
      reviewStatus?: "PUBLISHED" | "HIDDEN" | "REMOVED";
    }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/review-reports/${encodeURIComponent(reportId)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listNetworkGroups() {
    const res = await apiRequest<
      Array<{
        id: string;
        slug: string;
        name: string;
        specialty: string;
        description: string | null;
        isActive: boolean;
        memberCount: number;
        postCount: number;
        createdAt: string;
      }>
    >("/admin/network/groups");
    return res.data;
  },

  async createNetworkGroup(payload: {
    name: string;
    slug: string;
    specialty: string;
    description: string;
    isActive?: boolean;
  }) {
    const res = await apiRequest<unknown>("/admin/network/groups", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateNetworkGroup(
    groupId: string,
    payload: Partial<{
      name: string;
      slug: string;
      specialty: string;
      description: string;
      isActive: boolean;
    }>
  ) {
    const res = await apiRequest<unknown>(
      `/admin/network/groups/${encodeURIComponent(groupId)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async listNetworkReports(params: { status?: string; page?: number } = {}) {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        targetType: "POST" | "COMMENT";
        postId?: string;
        commentId?: string;
        reason: string;
        description: string;
        status: string;
        adminNotes?: string;
        contentPreview: string;
        contentStatus: string;
        authorName: string;
        createdAt: string;
      }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/admin/network/reports${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async moderateNetworkPost(
    postId: string,
    payload: { status: "PUBLISHED" | "HIDDEN" | "REMOVED"; moderationReason?: string }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/network/posts/${encodeURIComponent(postId)}/moderate`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async moderateNetworkComment(
    commentId: string,
    payload: { status: "PUBLISHED" | "HIDDEN" | "REMOVED"; moderationReason?: string }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/network/comments/${encodeURIComponent(commentId)}/moderate`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async resolveNetworkReport(
    reportId: string,
    payload: {
      status: "DISMISSED" | "ACTION_TAKEN";
      adminNotes?: string;
      contentStatus?: "PUBLISHED" | "HIDDEN" | "REMOVED";
    }
  ) {
    const res = await apiRequest<unknown>(
      `/admin/network/reports/${encodeURIComponent(reportId)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },
};

