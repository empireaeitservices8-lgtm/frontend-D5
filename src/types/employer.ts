export interface Employer {
  id: string;
  name: string;
  logo?: string;
  initials: string;
  location: string;
  organizationType: string;
  openJobs: number;
  isVerified: boolean;
  brandColor: string;
}