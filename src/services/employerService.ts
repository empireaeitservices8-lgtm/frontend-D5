import { apiDownloadBlob, apiRequest } from "@/lib/api";

export interface EmployerProfileDto {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  organizationType: string;
  designation: string;
  logo: string;
  coverImage: string;
  description: string;
  website: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  registrationNumber: string;
  establishedYear: number | null;
  employeeCount: string;
  verificationStatus: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
  isVerified: boolean;
  profileCompletion: number;
}

export interface EmployerJobDto {
  id: string;
  employerId: string;
  title: string;
  specialty: string;
  department: string;
  description: string;
  jobType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM";
  workMode: "ON_SITE" | "REMOTE" | "HYBRID";
  country: string;
  state: string;
  city: string;
  address: string;
  experienceMin: number;
  experienceMax: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryPeriod: "HOURLY" | "DAILY" | "MONTHLY" | "YEARLY";
  currency: string;
  showSalary: boolean;
  vacancies: number;
  status:
    | "DRAFT"
    | "PENDING_APPROVAL"
    | "REJECTED"
    | "PUBLISHED"
    | "PAUSED"
    | "CLOSED"
    | "EXPIRED"
    | "ARCHIVED";
  isFeatured: boolean;
  isUrgent: boolean;
  applicationDeadline: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  approvalType?: "INITIAL" | "MATERIAL_EDIT" | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  actions?: {
    canEdit?: boolean;
    canSubmit?: boolean;
    canWithdraw?: boolean;
    canPublish?: boolean;
    canPause?: boolean;
    canReopen?: boolean;
    canClose?: boolean;
    canArchive?: boolean;
    canDelete?: boolean;
  };
  responsibilities: Array<{ id: string; description: string }>;
  qualifications: Array<{ id: string; qualification: string; isRequired: boolean }>;
  certifications: Array<{ id: string; name: string; isRequired: boolean }>;
  skills: Array<{ id: string; name: string; isRequired: boolean }>;
  benefits: Array<{ id: string; description: string }>;
}

export interface EmployerOverviewDto {
  organizationName: string;
  contactName: string;
  verificationStatus: string;
  membership?: {
    hasActivePlan: boolean;
    planName: string | null;
    planCode: string | null;
    endsAt: string | null;
    jobPostLimit: number;
    jobPostsUsed: number;
    jobPostsReserved: number;
    jobPostsRemaining: number | null;
    isUnlimitedJobPosts: boolean;
  };
  stats: {
    totalJobs: number;
    publishedJobs: number;
    pendingApprovalJobs?: number;
    rejectedJobs?: number;
    draftJobs: number;
    pausedJobs: number;
    closedJobs: number;
    totalApplications: number;
    applicationsLast7Days?: number;
    underReviewApplications: number;
    shortlistedCandidates: number;
    upcomingInterviews: number;
    totalInterviews?: number;
    selectedCandidates: number;
    unreadMessages: number;
    unreadNotifications: number;
  };
  weeklyApplications?: Array<{
    label: string;
    startDate: string;
    endDate: string;
    count: number;
  }>;
  jobStatusDistribution: Record<string, number>;
  applicationStatusDistribution: Record<string, number>;
  recentApplications: Array<{
    id: string;
    jobId: string;
    jobTitle: string;
    candidateName: string;
    candidateDesignation: string;
    status: string;
    appliedAt: string;
  }>;
  upcomingInterviews: Array<{
    id: string;
    jobTitle: string;
    candidateName: string;
    mode: string;
    scheduledAt: string;
    status: string;
  }>;
}

export interface EmployerApplicationSummary {
  id: string;
  jobId: string;
  jobTitle: string;
  jobSpecialty: string;
  jobLocation: string;
  jobType: string;
  status: string;
  appliedAt: string;
  updatedAt: string;
  coverLetter: string;
  employerNotes: string;
  resumeName?: string;
  resumeFileName?: string;
  resumeDownloadUrl?: string;
  candidate: {
    id: string;
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    profileImage: string;
    designation: string;
    specialty: string;
    experienceYears: number;
    location: string;
    isVerified: boolean;
    skills: string[];
  };
  latestInterview: {
    id: string;
    mode: string;
    scheduledAt: string;
    status: string;
  } | null;
}

export interface EmployerInterviewItem {
  id: string;
  applicationId: string;
  applicationStatus: string;
  jobId: string;
  jobTitle: string;
  jobSpecialty: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateDesignation: string;
  mode: "ONLINE" | "IN_PERSON";
  scheduledAt: string;
  durationMinutes: number;
  location: string;
  meetingLink: string;
  instructions: string;
  status: "SCHEDULED" | "RESCHEDULED" | "COMPLETED" | "CANCELLED";
  cancelReason: string;
}

export const employerService = {
  async getOverview() {
    const res = await apiRequest<EmployerOverviewDto>("/employer/overview");
    return res.data;
  },

  async getAnalytics() {
    const res = await apiRequest<{
      summary: {
        totalJobs: number;
        totalApplications: number;
        shortlistingRate: number;
        selectionRate: number;
      };
      statusDistribution: Record<string, number>;
      funnel: Array<{ stage: string; count: number }>;
      applicationsOverTime: Array<{ date: string; count: number }>;
      jobPerformance: Array<{
        jobId: string;
        title: string;
        specialty: string;
        status: string;
        vacancies: number;
        applicationsCount: number;
        publishedAt: string | null;
      }>;
      interviewStatistics: Record<string, number>;
    }>("/employer/analytics");
    return res.data;
  },

  async getProfile() {
    const res = await apiRequest<EmployerProfileDto>("/employer/profile");
    return res.data;
  },

  async updateProfile(payload: Record<string, unknown>) {
    const res = await apiRequest<EmployerProfileDto>("/employer/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async uploadLogo(file: File) {
    const fd = new FormData();
    fd.append("logo", file);
    const res = await apiRequest<EmployerProfileDto>(
      "/employer/profile/logo",
      { method: "POST", body: fd }
    );
    return res.data;
  },

  async uploadCover(file: File) {
    const fd = new FormData();
    fd.append("coverImage", file);
    const res = await apiRequest<EmployerProfileDto>(
      "/employer/profile/cover",
      { method: "POST", body: fd }
    );
    return res.data;
  },

  // Jobs
  async getJobStatistics() {
    const res = await apiRequest<{
      totalJobs: number;
      draftJobs: number;
      pendingApprovalJobs: number;
      rejectedJobs: number;
      publishedJobs: number;
      pausedJobs: number;
      closedJobs: number;
      expiredJobs: number;
      archivedJobs: number;
      urgentJobs: number;
    }>("/employer/jobs/statistics");
    return res.data;
  },

  async listJobs(
    params: {
      search?: string;
      status?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      jobs: EmployerJobDto[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/employer/jobs${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getJobById(id: string) {
    const res = await apiRequest<EmployerJobDto>(
      `/employer/jobs/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async createJob(payload: Record<string, unknown>) {
    const res = await apiRequest<EmployerJobDto>("/employer/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateJob(id: string, payload: Record<string, unknown>) {
    const res = await apiRequest<EmployerJobDto>(
      `/employer/jobs/${encodeURIComponent(id)}`,
      { method: "PUT", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async deleteJob(id: string) {
    await apiRequest<null>(`/employer/jobs/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async changeJobStatus(
    id: string,
    action:
      | "submit"
      | "withdraw"
      | "publish"
      | "pause"
      | "reopen"
      | "close"
      | "archive"
  ) {
    const method =
      action === "submit" || action === "withdraw" ? "POST" : "PATCH";
    const res = await apiRequest<EmployerJobDto>(
      `/employer/jobs/${encodeURIComponent(id)}/${action}`,
      { method }
    );
    return res.data;
  },

  async submitJob(id: string) {
    const res = await apiRequest<EmployerJobDto>(
      `/employer/jobs/${encodeURIComponent(id)}/submit`,
      { method: "POST" }
    );
    return res.data;
  },

  async withdrawJobSubmission(id: string) {
    const res = await apiRequest<EmployerJobDto>(
      `/employer/jobs/${encodeURIComponent(id)}/withdraw`,
      { method: "POST" }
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
        admin?: { fullName: string } | null;
      }>
    >(`/employer/jobs/${encodeURIComponent(id)}/moderation-logs`);
    return res.data;
  },

  // Applications
  async listApplications(
    params: {
      jobId?: string;
      status?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: EmployerApplicationSummary[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      statistics: Record<string, number>;
    }>(`/employer/applications${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getApplicationById(id: string) {
    const res = await apiRequest<{
      id: string;
      jobId: string;
      job: { id: string; title: string; specialty: string; location: string };
      status: string;
      allowedNextStatuses: string[];
      coverLetter: string;
      employerNotes: string;
      resumeName?: string;
      resumeFileName?: string;
      resumeDownloadUrl?: string;
      submittedCredentials?: Array<{
        id: string;
        credentialId?: string;
        type: string;
        title: string;
        issuingAuthority: string;
        registrationNumber: string;
        fileName: string;
        fileSize: number;
        verificationStatus: string;
        downloadUrl: string;
      }>;
      appliedAt: string;
      candidate: {
        id: string;
        userId: string;
        fullName: string;
        email: string;
        phone: string;
        profileImage: string;
        designation: string;
        specialty: string;
        professionalSummary: string;
        experienceYears: number;
        location: string;
        availability: string;
        isVerified: boolean;
        verificationStatus: string;
        education: Array<{
          id: string;
          degree: string;
          institution: string;
          graduationYear: number;
        }>;
        workExperience: Array<{
          id: string;
          organization: string;
          designation: string;
          currentlyWorking: boolean;
          responsibilities?: string;
        }>;
        skills: string[];
        verifiedCredentials: Array<{
          id: string;
          type: string;
          title: string;
          issuingAuthority: string;
          registrationNumber?: string;
          downloadUrl?: string;
        }>;
      };
      statusHistory: Array<{
        id: string;
        status: string;
        note: string;
        createdAt: string;
      }>;
      interviews: Array<{
        id: string;
        mode: string;
        scheduledAt: string;
        durationMinutes: number;
        location: string;
        meetingLink: string;
        instructions: string;
        status: string;
      }>;
    }>(`/employer/applications/${encodeURIComponent(id)}`);
    return res.data;
  },

  async updateApplicationStatus(
    id: string,
    payload: { status: string; note?: string; employerNotes?: string }
  ) {
    const res = await apiRequest<unknown>(
      `/employer/applications/${encodeURIComponent(id)}/status`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async updateApplicationNotes(id: string, employerNotes: string) {
    const res = await apiRequest<unknown>(
      `/employer/applications/${encodeURIComponent(id)}/notes`,
      { method: "PATCH", body: JSON.stringify({ employerNotes }) }
    );
    return res.data;
  },

  async downloadApplicationResume(id: string, preview = false) {
    return apiDownloadBlob(
      `/employer/applications/${encodeURIComponent(id)}/resume${
        preview ? "?preview=true" : ""
      }`,
      "Unable to download candidate resume"
    );
  },

  async downloadApplicationCredential(
    applicationId: string,
    docId: string,
    preview = false
  ) {
    return apiDownloadBlob(
      `/employer/applications/${encodeURIComponent(
        applicationId
      )}/credentials/${encodeURIComponent(docId)}/download${
        preview ? "?preview=true" : ""
      }`,
      "Unable to download candidate credential"
    );
  },

  // Interviews
  async listInterviews(
    params: { scope?: string; status?: string; jobId?: string } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: EmployerInterviewItem[];
      total: number;
    }>(`/employer/interviews${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async scheduleInterview(payload: {
    applicationId: string;
    mode: "ONLINE" | "IN_PERSON";
    scheduledAt: string;
    durationMinutes?: number;
    location?: string;
    meetingLink?: string;
    instructions?: string;
  }) {
    const res = await apiRequest<unknown>("/employer/interviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async rescheduleInterview(
    id: string,
    payload: Record<string, unknown>
  ) {
    const res = await apiRequest<unknown>(
      `/employer/interviews/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return res.data;
  },

  async completeInterview(id: string) {
    await apiRequest<unknown>(
      `/employer/interviews/${encodeURIComponent(id)}/complete`,
      { method: "PATCH" }
    );
  },

  async cancelInterview(id: string, cancelReason?: string) {
    await apiRequest<unknown>(
      `/employer/interviews/${encodeURIComponent(id)}/cancel`,
      { method: "PATCH", body: JSON.stringify({ cancelReason }) }
    );
  },

  // Talent, Saved Candidates, Saved Searches & Invitations
  async searchTalent(
    params: {
      search?: string;
      specialty?: string;
      location?: string;
      qualification?: string;
      skill?: string;
      availability?: string;
      minExperience?: number;
      minRating?: number;
      verifiedOnly?: boolean;
      openToWorkOnly?: boolean;
      sort?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<{
        id: string;
        userId: string;
        fullName: string;
        email?: string;
        phone?: string;
        profileImage: string;
        designation: string;
        specialty: string;
        qualification: string;
        experienceYears: number;
        location: string;
        availability: string;
        openToWork: boolean;
        isVerified: boolean;
        hasPublicPortfolio?: boolean;
        rating?: number;
        reviewCount?: number;
        skills: string[];
        summary: string;
        isSaved: boolean;
      }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      ratingFilterSupported?: boolean;
      ratingFilterNote?: string;
    }>(`/employer/talent${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getTalentProfile(jobSeekerId: string) {
    const res = await apiRequest<{
      id: string;
      userId: string;
      fullName: string;
      email?: string;
      phone?: string;
      profileImage: string;
      designation: string;
      specialty: string;
      qualification: string;
      experienceYears: number;
      location: string;
      preferredLocation: string;
      preferredJobType: string;
      availability: string;
      openToWork: boolean;
      willingToRelocate: boolean;
      isVerified: boolean;
      hasPublicPortfolio: boolean;
      rating?: number;
      reviewCount?: number;
      isSaved: boolean;
      summary: string;
      skills: string[];
      languages: string[];
      education: Array<{
        id: string;
        degree: string;
        institution: string;
        graduationYear: number;
      }>;
      workExperience: Array<{
        id: string;
        designation: string;
        organization: string;
        startDate: string;
        endDate?: string;
        currentlyWorking: boolean;
        responsibilities: string;
      }>;
      certifications: Array<{
        id: string;
        name: string;
        issuingBody?: string;
      }>;
      verifiedCredentials: Array<{
        id: string;
        type: string;
        title: string;
        issuingAuthority: string;
        registrationNumber: string;
        verifiedAt?: string;
      }>;
    }>(`/employer/talent/${encodeURIComponent(jobSeekerId)}`);
    return res.data;
  },

  async listSavedSearches() {
    const res = await apiRequest<
      Array<{
        id: string;
        name: string;
        criteria: Record<string, unknown>;
        createdAt: string;
        updatedAt: string;
      }>
    >("/employer/talent/saved-searches");
    return res.data;
  },

  async createSavedSearch(payload: {
    name: string;
    criteria: Record<string, unknown>;
  }) {
    const res = await apiRequest<{
      id: string;
      name: string;
      criteria: Record<string, unknown>;
      createdAt: string;
      updatedAt: string;
    }>("/employer/talent/saved-searches", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateSavedSearch(
    id: string,
    payload: { name?: string; criteria?: Record<string, unknown> }
  ) {
    const res = await apiRequest<{
      id: string;
      name: string;
      criteria: Record<string, unknown>;
      createdAt: string;
      updatedAt: string;
    }>(`/employer/talent/saved-searches/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteSavedSearch(id: string) {
    await apiRequest<null>(
      `/employer/talent/saved-searches/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  async executeSavedSearch(id: string, params: { page?: number; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    const res = await apiRequest<
      Awaited<ReturnType<typeof employerService.searchTalent>>
    >(`/employer/talent/saved-searches/${encodeURIComponent(id)}/execute${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async listSavedCandidates() {
    const res = await apiRequest<
      Array<{
        id: string;
        jobSeekerId: string;
        notes: string;
        savedAt: string;
        candidate: {
          id: string;
          userId: string;
          fullName: string;
          designation: string;
          specialty: string;
          qualification: string;
          experienceYears: number;
          location: string;
          isVerified: boolean;
          openToWork: boolean;
          skills: string[];
        };
      }>
    >("/employer/saved-candidates");
    return res.data;
  },

  async saveCandidate(jobSeekerId: string, notes?: string) {
    await apiRequest<unknown>(
      `/employer/saved-candidates/${encodeURIComponent(jobSeekerId)}`,
      { method: "POST", body: JSON.stringify({ notes }) }
    );
  },

  async removeSavedCandidate(jobSeekerId: string) {
    await apiRequest<null>(
      `/employer/saved-candidates/${encodeURIComponent(jobSeekerId)}`,
      { method: "DELETE" }
    );
  },

  async listSentInvitations() {
    const res = await apiRequest<
      Array<{
        id: string;
        jobId: string;
        jobTitle: string;
        candidateName: string;
        candidateDesignation: string;
        status: string;
        message: string;
        receivedAt: string;
        expiresAt: string;
      }>
    >("/employer/invitations");
    return res.data;
  },

  async sendInvitation(payload: {
    jobId: string;
    jobSeekerId: string;
    message: string;
    expiresInDays?: number;
  }) {
    const res = await apiRequest<unknown>("/employer/invitations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async listReviews() {
    const res = await apiRequest<{
      isVerifiedEmployer: boolean;
      submittedReviews: Array<{
        id: string;
        jobSeekerId: string;
        candidateName: string;
        candidateDesignation: string;
        rating: number;
        comment: string;
        status: string;
        createdAt: string;
      }>;
      eligibleCandidates: Array<{
        jobSeekerId: string;
        fullName: string;
        designation: string;
        jobTitle: string;
      }>;
    }>("/employer/reviews");
    return res.data;
  },

  async submitReview(payload: {
    jobSeekerId: string;
    rating: number;
    comment?: string;
  }) {
    const res = await apiRequest<unknown>("/employer/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  // Organization Verification
  async listVerificationDocs() {
    const res = await apiRequest<{
      verificationStatus: string;
      organizationName: string;
      documents: Array<{
        id: string;
        documentType: string;
        title: string;
        registrationNumber: string;
        fileName: string;
        fileSize: number;
        status: string;
        rejectionReason?: string;
        submittedAt: string;
      }>;
    }>("/employer/verification");
    return res.data;
  },

  async submitVerificationDoc(payload: {
    documentType: string;
    title: string;
    registrationNumber?: string;
    file: File;
  }) {
    const fd = new FormData();
    fd.append("documentType", payload.documentType);
    fd.append("title", payload.title);
    if (payload.registrationNumber) {
      fd.append("registrationNumber", payload.registrationNumber);
    }
    fd.append("document", payload.file);
    const res = await apiRequest<unknown>("/employer/verification", {
      method: "POST",
      body: fd,
    });
    return res.data;
  },

  async resubmitVerificationDoc(
    id: string,
    payload: {
      documentType: string;
      title: string;
      registrationNumber?: string;
      file: File;
    }
  ) {
    const fd = new FormData();
    fd.append("documentType", payload.documentType);
    fd.append("title", payload.title);
    if (payload.registrationNumber) {
      fd.append("registrationNumber", payload.registrationNumber);
    }
    fd.append("document", payload.file);
    const res = await apiRequest<unknown>(
      `/employer/verification/${encodeURIComponent(id)}/resubmit`,
      {
        method: "PATCH",
        body: fd,
      }
    );
    return res.data;
  },

  async deleteVerificationDoc(id: string) {
    await apiRequest<null>(
      `/employer/verification/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  async downloadVerificationDoc(id: string) {
    return apiDownloadBlob(
      `/employer/verification/${encodeURIComponent(id)}/download`,
      "Unable to download verification document"
    );
  },
};

