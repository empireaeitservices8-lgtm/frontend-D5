"use client";

import { useEffect, useState } from "react";
import PublicFetchBanner from "@/components/common/PublicFetchBanner";
import HeroSection from "@/components/public/home/HeroSection";
import SpecialtySection from "@/components/public/home/SpecialtySection";
import FeaturedJobs from "@/components/public/home/FeaturedJobs";
import TrustedEmployers from "@/components/public/home/TrustedEmployers";
import FeaturedProfessionals from "@/components/public/home/FeaturedProfessionals";
import HowItWorks from "@/components/public/home/HowItWorks";
import UpcomingEvents from "@/components/public/home/UpcomingEvents";
import LatestNews from "@/components/public/home/LatestNews";
import EmployerCTA from "@/components/public/home/EmployerCTA";
import { publicService } from "@/services/publicService";
import type { Job } from "@/types/job";
import type { Employer } from "@/types/employer";
import type { Professional } from "@/types/professional";
import type { HealthcareEvent } from "@/types/event";
import type { NewsArticle } from "@/types/news";

export default function HomeContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<{
    featuredJobs: Job[];
    trustedEmployers: Employer[];
    featuredProfessionals: Professional[];
    upcomingEvents: HealthcareEvent[];
    featuredCourses: Array<Record<string, unknown>>;
    latestNews: NewsArticle[];
    specialties: Array<{ id: string; name: string; slug: string }>;
  }>({
    featuredJobs: [],
    trustedEmployers: [],
    featuredProfessionals: [],
    upcomingEvents: [],
    featuredCourses: [],
    latestNews: [],
    specialties: [],
  });

  useEffect(() => {
    publicService
      .getHomeData()
      .then((res) => {
        setData({
          featuredJobs: res.featuredJobs as unknown as Job[],
          trustedEmployers: res.trustedEmployers as unknown as Employer[],
          featuredProfessionals:
            res.featuredProfessionals as unknown as Professional[],
          upcomingEvents: res.upcomingEvents as unknown as HealthcareEvent[],
          featuredCourses: res.featuredCourses || [],
          latestNews: res.latestNews as unknown as NewsArticle[],
          specialties: res.specialties || [],
        });
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load live marketplace data right now."
        );
      })
      .finally(() => setLoading(false));
  }, [reloadKey]);

  return (
    <>
      <HeroSection />
      <SpecialtySection specialties={data.specialties} />
      {error && !loading && (
        <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8">
          <PublicFetchBanner
            error={error}
            className=""
            onRetry={() => {
              setError("");
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
          />
        </div>
      )}
      <FeaturedJobs jobs={data.featuredJobs} loading={loading} />
      <TrustedEmployers employers={data.trustedEmployers} loading={loading} />
      <FeaturedProfessionals
        professionals={data.featuredProfessionals}
        loading={loading}
      />
      <HowItWorks />
      <UpcomingEvents
        events={data.upcomingEvents}
        courses={data.featuredCourses}
        loading={loading}
      />
      <LatestNews articles={data.latestNews} loading={loading} />
      <EmployerCTA />
    </>
  );
}

