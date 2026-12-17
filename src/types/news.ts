export type NewsCategory =
  | "INDUSTRY_UPDATES"
  | "MEDICAL_INNOVATION"
  | "CAREER_GUIDANCE"
  | "RECRUITMENT_TRENDS"
  | "HEALTHCARE_EDUCATION";

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  coverImage?: string;
  author: string;
  publishedAt: string;
  readingTime: number;
  isFeatured: boolean;
}