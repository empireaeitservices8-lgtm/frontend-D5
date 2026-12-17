import type { Professional } from "@/types/professional";

export interface ProfessionalEducation {
  id: string;
  degree: string;
  institution?: string;
  fieldOfStudy?: string;
  startYear?: number;
  endYear?: number;
}

export interface ProfessionalExperience {
  id: string;
  designation: string;
  organization?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
  description: string;
}

export interface ProfessionalCertification {
  id: string;
  name: string;
  issuingOrganization?: string;
  issuedYear?: number;
  expiryYear?: number;
}

export interface ProfessionalPortfolio {
  id: string;
  title: string;
  description: string;
  url?: string;
}

export interface ProfessionalReview {
  id: string;
  reviewerName: string;
  reviewerRole: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProfessionalDetailsData {
  summary: string;
  education: ProfessionalEducation[];
  experience: ProfessionalExperience[];
  certifications: ProfessionalCertification[];
  languages: string[];
  specializations: string[];
  preferredLocations: string[];
  preferredJobTypes: string[];
  portfolio: ProfessionalPortfolio[];
  reviews: ProfessionalReview[];
}

export interface DetailedProfessional
  extends Professional {
  details: ProfessionalDetailsData;
}