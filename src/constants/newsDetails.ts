
import { featuredNews } from "@/constants/featuredNews";
import type { NewsArticle } from "@/types/news";

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface DetailedNewsArticle extends NewsArticle {
  introduction: string;
  sections: ArticleSection[];
  keyTakeaways: string[];
  conclusion: string;
  tags: string[];
}

function getArticleContent(
  article: NewsArticle
): Omit<DetailedNewsArticle, keyof NewsArticle> {

  switch (article.category) {
    case "MEDICAL_INNOVATION":
      return {
        introduction:
          "Technology continues to influence how healthcare organisations deliver services, manage information and support clinical professionals.",

        sections: [
          {
            heading: "Technology in Modern Healthcare",
            paragraphs: [
              "Digital tools can support healthcare teams in managing workflows, accessing information and coordinating patient care.",
              "Artificial intelligence and automation are being explored in areas such as administrative processes, medical imaging and clinical decision support.",
            ],
          },
          {
            heading: "Opportunities for Healthcare Professionals",
            paragraphs: [
              "Healthcare professionals can benefit from developing digital literacy and understanding the technologies used within their organisations.",
              "Technology should support professional judgement rather than replace appropriate clinical oversight.",
            ],
          },
          {
            heading: "Preparing for the Future",
            paragraphs: [
              "Continuous learning, responsible technology adoption and awareness of patient privacy remain important considerations.",
            ],
          },
        ],

        keyTakeaways: [
          "Develop relevant digital skills.",
          "Prioritise patient privacy and safety.",
          "Maintain appropriate professional oversight.",
        ],

        conclusion:
          "Healthcare innovation creates opportunities for professional development while requiring careful and responsible implementation.",

        tags: [
          "Healthcare Technology",
          "Innovation",
          "Digital Health",
          "Artificial Intelligence",
        ],
      };

    case "CAREER_GUIDANCE":
      return {
        introduction:
          "Building a successful healthcare career requires professional knowledge, practical experience and a commitment to continuous learning.",

        sections: [
          {
            heading: "Develop Essential Professional Skills",
            paragraphs: [
              "Communication, teamwork, adaptability and professional responsibility are valuable across healthcare roles.",
              "Professionals should also maintain the qualifications and registrations required for their particular occupation.",
            ],
          },
          {
            heading: "Build a Strong Professional Profile",
            paragraphs: [
              "A clear professional profile should accurately represent your qualifications, experience, certifications and relevant skills.",
              "Tailor your resume to the requirements of each opportunity and avoid including unnecessary sensitive personal information.",
            ],
          },
          {
            heading: "Invest in Continuous Learning",
            paragraphs: [
              "Relevant training programmes, workshops and professional courses can support career development.",
            ],
          },
        ],

        keyTakeaways: [
          "Keep professional qualifications updated.",
          "Maintain an accurate resume.",
          "Develop communication and teamwork skills.",
          "Explore relevant learning opportunities.",
        ],

        conclusion:
          "A thoughtful approach to professional development can help healthcare professionals prepare for new career opportunities.",

        tags: [
          "Career Development",
          "Healthcare Careers",
          "Professional Skills",
          "Job Search",
        ],
      };

    case "RECRUITMENT_TRENDS":
      return {
        introduction:
          "Healthcare recruitment involves connecting qualified professionals with organisations that need their expertise.",

        sections: [
          {
            heading: "Skills-Based Recruitment",
            paragraphs: [
              "Employers can assess candidates based on relevant qualifications, practical experience and role-specific competencies.",
              "Clear job descriptions help candidates understand expectations before applying.",
            ],
          },
          {
            heading: "Professional Credential Verification",
            paragraphs: [
              "Credential verification is particularly important in regulated healthcare occupations.",
              "Employers should follow applicable requirements when checking qualifications, registrations and professional experience.",
            ],
          },
          {
            heading: "Digital Recruitment Platforms",
            paragraphs: [
              "Digital recruitment platforms can simplify job discovery, application management and communication between candidates and employers.",
            ],
          },
        ],

        keyTakeaways: [
          "Publish clear job requirements.",
          "Verify relevant professional credentials.",
          "Maintain fair recruitment practices.",
          "Protect candidate information.",
        ],

        conclusion:
          "Effective healthcare recruitment requires a balance between efficient processes, professional standards and candidate experience.",

        tags: [
          "Healthcare Recruitment",
          "Talent Acquisition",
          "Employers",
          "Hiring",
        ],
      };

    default:
      return {
        introduction: article.excerpt,

        sections: [
          {
            heading: "Understanding the Topic",
            paragraphs: [
              article.excerpt,
              "Healthcare professionals can benefit from staying informed about developments relevant to their occupation.",
            ],
          },
          {
            heading: "Professional Development",
            paragraphs: [
              "Continuous learning and access to reliable information can support professional growth.",
            ],
          },
        ],

        keyTakeaways: [
          "Stay informed about healthcare developments.",
          "Use reliable professional resources.",
          "Continue developing relevant skills.",
        ],

        conclusion:
          "D5 Connect aims to support healthcare professionals through career opportunities and educational resources.",

        tags: [
          "Healthcare",
          "Professional Development",
          "Healthcare News",
        ],
      };
  }
}

export const detailedNews: DetailedNewsArticle[] =
  featuredNews.map((article) => ({
    ...article,
    ...getArticleContent(article),
  }));

export function getNewsBySlug(slug: string) {
  return detailedNews.find(
    (article) => article.slug === slug
  );
}
