import type { NewsArticle } from "@/types/news";

export const featuredNews: NewsArticle[] = [
  {
    id: "news-001",
    slug: "future-of-ai-in-healthcare",
    title: "The Future of Artificial Intelligence in Healthcare",
    excerpt:
      "Explore how artificial intelligence is being used in medical diagnostics, patient care and healthcare delivery.",
    category: "MEDICAL_INNOVATION",
    author: "D5 Connect Editorial",
    publishedAt: "2026-12-12",
    readingTime: 5,
    isFeatured: true,
  },
  {
    id: "news-002",
    slug: "essential-skills-for-healthcare-professionals",
    title: "Essential Skills for Healthcare Professionals",
    excerpt:
      "Discover the clinical, technical and interpersonal skills that can support your professional growth in healthcare.",
    category: "CAREER_GUIDANCE",
    author: "D5 Connect Editorial",
    publishedAt: "2026-12-10",
    readingTime: 4,
    isFeatured: true,
  },
  {
    id: "news-003",
    slug: "emerging-trends-in-healthcare-recruitment",
    title: "Emerging Trends in Healthcare Recruitment",
    excerpt:
      "Explore digital recruitment, professional credential verification and changing approaches to healthcare talent acquisition.",
    category: "RECRUITMENT_TRENDS",
    author: "D5 Connect Editorial",
    publishedAt: "2026-12-08",
    readingTime: 6,
    isFeatured: true,
  },
];