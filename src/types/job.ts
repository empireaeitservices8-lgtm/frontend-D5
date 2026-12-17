export type JobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "LOCUM";

export type WorkMode =
  | "ON_SITE"
  | "REMOTE"
  | "HYBRID";

export interface Job {
  id: string;
  title: string;
  employerName: string;
  employerLogo?: string;
  isVerified: boolean;
  location: string;
  specialty: string;
  jobType: JobType;
  workMode: WorkMode;
  experience: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  postedAt: string;
  isFeatured: boolean;
}