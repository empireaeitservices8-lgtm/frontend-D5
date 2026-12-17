import { apiRequest } from "@/lib/api";

export interface JobSeekerOverviewData {
  firstName: string;
  profileCompletion: number;
  verificationStatus: string;
  stats: {
    totalApplications: number;
    underReviewApplications: number;
    shortlistedApplications: number;
    upcomingInterviews: number;
    savedJobsCount: number;
    pendingInvitationsCount: number;
    unreadMessagesCount: number;
    unreadNotificationsCount: number;
    upcomingEventsCount: number;
  };
  recentApplications: Array<{
    id: string;
    jobId: string;
    jobTitle: string;
    employerName: string;
    location: string;
    status: string;
    appliedAt: string;
  }>;
  recentNotifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    link: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
  recommendedJobs: Array<{
    id: string;
    title: string;
    employerName: string;
    isVerified: boolean;
    location: string;
    jobType: string;
    workMode: string;
    specialty: string;
  }>;
}

export const dashboardService = {
  async getJobSeekerOverview() {
    const res = await apiRequest<JobSeekerOverviewData>(
      "/job-seeker/overview"
    );
    return res.data;
  },
};

