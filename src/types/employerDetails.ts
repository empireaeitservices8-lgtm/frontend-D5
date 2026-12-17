import type { Employer } from "@/types/employer";

export interface EmployerDetailsData {
  description: string;
  establishedYear?: number;
  employeeCount?: string;
  address: string;
  website?: string;
  email?: string;
  phone?: string;
  mapUrl?: string;
  coverImage?: string;
  departments: string[];
  specialties: string[];
  benefits: string[];
  workplaceCulture: string;
}

export interface DetailedEmployer extends Employer {
  details: EmployerDetailsData;
}