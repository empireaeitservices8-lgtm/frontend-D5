
import { featuredJobs } from "@/constants/featuredJobs";

import type {
  JobInvitation,
  InvitationStatus,
} from "@/types/invitation";

export function createDemoInvitations(): JobInvitation[] {
  const now = Date.now();

  const DAY = 24 * 60 * 60 * 1000;

  const statuses: InvitationStatus[] = [
    "PENDING",
    "PENDING",
    "ACCEPTED",
    "DECLINED",
  ];

  return featuredJobs.slice(0, 4).map((job, index) => {
    const status = statuses[index];

    return {
      id: `invitation-${index + 1}`,

      jobId: job.id,
      jobTitle: job.title,

      employerId: `demo-employer-${index + 1}`,
      employerName: job.employerName,
      employerLogo: job.employerLogo,
      isVerified: job.isVerified,

      location: job.location,
      specialty: job.specialty,
      jobType: job.jobType,
      experience: job.experience,

      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      currency: job.currency,

      recruiterName: "Demo Recruitment Team",
      recruiterDesignation: "Talent Acquisition",

      message:
        `Hello! We came across your professional profile ` +
        `and would like to invite you to explore the ` +
        `${job.title} opportunity at ${job.employerName}. ` +
        `We would be interested in discussing your ` +
        `qualifications and career goals with you.`,

      requirements: [
        `Relevant qualifications in ${job.specialty}`,
        "Strong communication and interpersonal skills",
        "Commitment to quality healthcare services",
        "Relevant professional credentials where required",
      ],

      status,

      receivedAt: new Date(
        now - (index + 1) * DAY
      ).toISOString(),

      expiresAt: new Date(
        now + (7 - index) * DAY
      ).toISOString(),

      respondedAt:
        status === "ACCEPTED" || status === "DECLINED"
          ? new Date(now - DAY).toISOString()
          : undefined,

      isRead: index > 1,
    };
  });
}
