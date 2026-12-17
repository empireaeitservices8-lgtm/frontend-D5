import type { Job } from "@/types/job";

export interface JobDetailsData {
  description: string;
  responsibilities: string[];
  qualifications: string[];
  certifications: string[];
  skills: string[];
  benefits: string[];
  department: string;
  vacancies: number;
  applicationDeadline: string;
  employerDescription: string;
}

export interface DetailedJob extends Job {
  details: JobDetailsData;
}