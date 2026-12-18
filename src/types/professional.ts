export type AvailabilityStatus =
  | "OPEN_TO_WORK"
  | "AVAILABLE_IMMEDIATELY"
  | "NOT_AVAILABLE";

export interface Professional {
  id: string;
  fullName: string;
  initials: string;
  profileImage?: string;
  designation: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  location: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  isFeatured?: boolean;
  availability: AvailabilityStatus;
  skills: string[];
  avatarColor: string;
}