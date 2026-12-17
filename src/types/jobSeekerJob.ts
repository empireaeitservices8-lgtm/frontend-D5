
export type JobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "LOCUM";

export type WorkMode =
  | "ON_SITE"
  | "REMOTE"
  | "HYBRID";

export type SalaryPeriod =
  | "HOURLY"
  | "DAILY"
  | "MONTHLY"
  | "YEARLY";

export type JobSortOption =
  | "LATEST"
  | "OLDEST"
  | "SALARY_HIGH"
  | "SALARY_LOW"
  | "TITLE_ASC";

// ==========================================
// JOB CARD
// ==========================================

export interface JobSeekerJob {
  id: string;
  employerId: string;

  title: string;
  specialty: string;
  department: string;

  employerName: string;
  employerLogo: string;
  organizationType: string;
  isVerified: boolean;

  location: string;
  country: string;
  state: string;
  city: string;

  jobType: JobType;
  workMode: WorkMode;

  experienceMin: number;
  experienceMax: number | null;
  experience: string;

  salaryMin: number | null;
  salaryMax: number | null;
  salaryPeriod: SalaryPeriod;
  currency: string;
  showSalary: boolean;

  vacancies: number;

  isFeatured: boolean;
  isUrgent: boolean;

  status: "PUBLISHED";

  postedAt: string;
  applicationDeadline: string | null;

  skills: string[];

  canApply: boolean;
}

// ==========================================
// EMPLOYER INFORMATION
// ==========================================

export interface JobEmployer {
  id: string;
  name: string;
  organizationType: string;

  logo: string;
  description: string;
  website: string;

  city: string;
  state: string;
  country: string;

  isVerified: boolean;
}

// ==========================================
// COMPLETE JOB DETAILS
// ==========================================

export interface JobSeekerJobDetails
  extends JobSeekerJob {
  description: string;
  address: string;

  responsibilities: string[];
  qualifications: string[];
  certifications: string[];
  benefits: string[];

  qualificationDetails: {
    id: string;
    qualification: string;
    isRequired: boolean;
  }[];

  certificationDetails: {
    id: string;
    name: string;
    isRequired: boolean;
  }[];

  skillDetails: {
    id: string;
    name: string;
    isRequired: boolean;
  }[];

  employerDescription: string;

  employer: JobEmployer;
}

// ==========================================
// JOB FILTERS
// ==========================================

export interface JobSeekerJobFilters {
  search?: string;
  location?: string;
  specialty?: string;

  jobType?: JobType | "";
  workMode?: WorkMode | "";

  country?: string;
  state?: string;
  city?: string;

  experience?: number | "";

  minSalary?: number | string;
  salaryPeriod?: SalaryPeriod | "";
  currency?: string;

  verifiedOnly?: boolean;
  featuredOnly?: boolean;
  urgentOnly?: boolean;

  sort?: JobSortOption;

  page?: number;
  limit?: number;
}

// ==========================================
// PAGINATION
// ==========================================

export interface PaginatedJobSeekerJobs {
  jobs: JobSeekerJob[];

  total: number;
  page: number;
  limit: number;
  totalPages: number;

  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// ==========================================
// DEFAULT FILTERS
// ==========================================

export const defaultJobFilters: JobSeekerJobFilters = {
  search: "",
  location: "",
  specialty: "",
  jobType: "",
  workMode: "",
  country: "",
  state: "",
  city: "",
  experience: "",
  minSalary: "",
  salaryPeriod: "",
  currency: "",
  verifiedOnly: false,
  featuredOnly: false,
  urgentOnly: false,
  sort: "LATEST",
  page: 1,
  limit: 10,
};
