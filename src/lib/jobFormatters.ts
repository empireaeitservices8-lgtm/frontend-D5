
import type {
  JobSeekerJob,
  JobType,
  WorkMode,
  SalaryPeriod,
} from "@/types/jobSeekerJob";

// ==========================================
// JOB TYPE LABELS
// ==========================================

export const jobTypeLabels: Record<
  JobType,
  string
> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  LOCUM: "Locum",
};

// ==========================================
// WORK MODE LABELS
// ==========================================

export const workModeLabels: Record<
  WorkMode,
  string
> = {
  ON_SITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

// ==========================================
// SALARY PERIOD LABELS
// ==========================================

const salaryPeriodLabels: Record<
  SalaryPeriod,
  string
> = {
  HOURLY: "hour",
  DAILY: "day",
  MONTHLY: "month",
  YEARLY: "year",
};

// ==========================================
// FORMAT CURRENCY
// ==========================================

const formatCurrency = (
  amount: number,
  currency: string
): string => {
  try {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }
    ).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-IN")}`;
  }
};

// ==========================================
// FORMAT JOB SALARY
// ==========================================

export const formatJobSalary = (
  job: Pick<
    JobSeekerJob,
    | "salaryMin"
    | "salaryMax"
    | "currency"
    | "salaryPeriod"
    | "showSalary"
  >
): string => {
  if (!job.showSalary) {
    return "Salary not disclosed";
  }

  const {
    salaryMin,
    salaryMax,
    currency,
    salaryPeriod,
  } = job;

  const period =
    salaryPeriodLabels[salaryPeriod];

  if (
    salaryMin === null &&
    salaryMax === null
  ) {
    return "Salary not disclosed";
  }

  if (
    salaryMin !== null &&
    salaryMax !== null
  ) {
    if (salaryMin === salaryMax) {
      return `${formatCurrency(
        salaryMin,
        currency
      )} / ${period}`;
    }

    return `${formatCurrency(
      salaryMin,
      currency
    )} - ${formatCurrency(
      salaryMax,
      currency
    )} / ${period}`;
  }

  if (salaryMin !== null) {
    return `From ${formatCurrency(
      salaryMin,
      currency
    )} / ${period}`;
  }

  if (salaryMax !== null) {
    return `Up to ${formatCurrency(
      salaryMax,
      currency
    )} / ${period}`;
  }

  return "Salary not disclosed";
};

// ==========================================
// FORMAT DATE
// ==========================================

export const formatJobDate = (
  value: string | null
): string => {
  if (!value) {
    return "Not specified";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(date);
};
