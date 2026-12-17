import { apiRequest } from "@/lib/api";

export const publicService = {
  async getHomeData() {
    const res = await apiRequest<{
      featuredJobs: Array<Record<string, unknown>>;
      trustedEmployers: Array<Record<string, unknown>>;
      featuredProfessionals: Array<Record<string, unknown>>;
      upcomingEvents: Array<Record<string, unknown>>;
      featuredCourses: Array<Record<string, unknown>>;
      latestNews: Array<Record<string, unknown>>;
      specialties: Array<{ id: string; name: string; slug: string }>;
    }>("/public/home");
    return res.data;
  },

  async listJobs(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    const res = await apiRequest<{
      jobs: Array<Record<string, unknown>>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/public/jobs${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getJobById(id: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/jobs/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async listEmployers(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/public/employers${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getEmployerById(id: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/employers/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async listProfessionals(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/public/professionals${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getProfessionalById(id: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/professionals/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async listEvents(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/public/events${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getEventById(id: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/events/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async listCourses(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/public/courses${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getCourseById(id: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/courses/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async listNews(params: Record<string, string | number | boolean | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== false) query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/public/news${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getNewsBySlug(slug: string) {
    const res = await apiRequest<Record<string, unknown>>(
      `/public/news/${encodeURIComponent(slug)}`
    );
    return res.data;
  },

  async listPlans(audience?: "JOB_SEEKER" | "EMPLOYER") {
    const res = await apiRequest<Array<Record<string, unknown>>>(
      `/public/plans${audience ? `?audience=${audience}` : ""}`
    );
    return res.data;
  },

  async submitContact(payload: {
    fullName: string;
    email: string;
    enquiryType: string;
    subject: string;
    message: string;
  }) {
    const res = await apiRequest<{ id: string; subject: string; status: string }>(
      "/public/contact",
      { method: "POST", body: JSON.stringify(payload) }
    );
    return res.data;
  },
};

