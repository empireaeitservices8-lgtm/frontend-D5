export type NewsCategory =
  | "Healthcare Policy"
  | "Medical Research"
  | "Hospital News"
  | "Career Tips"
  | "General Healthcare News"
  | "INDUSTRY_UPDATES"
  | "MEDICAL_INNOVATION"
  | "CAREER_GUIDANCE"
  | "RECRUITMENT_TRENDS"
  | "HEALTHCARE_EDUCATION"
  | (string & {});

export const MEMBER_NEWS_CATEGORIES = [
  "Healthcare Policy",
  "Medical Research",
  "Hospital News",
  "Career Tips",
  "General Healthcare News",
] as const;

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  coverImage?: string;
  author: string;
  authorDesignation?: string;
  publishedAt: string;
  readingTime: number;
  isFeatured: boolean;
  isPinned?: boolean;
  viewCount?: number;
  isBookmarked?: boolean;
}

export interface NewsSubmission {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorDesignation?: string | null;
  coverImage?: string | null;
  readingTime: number;
  status: string;
  isFeatured: boolean;
  isPinned: boolean;
  viewCount: number;
  submittedAt?: string | null;
  scheduledAt?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}