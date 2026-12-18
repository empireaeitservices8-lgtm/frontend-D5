import { apiRequest } from "@/lib/api";
import type { NewsArticle, NewsSubmission } from "@/types/news";

export const memberNewsService = {
  getPublishedFeed(params: { search?: string; category?: string; page?: number; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.category && params.category !== "ALL") query.set("category", params.category);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    return apiRequest<{
      items: NewsArticle[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/news/feed${qs ? `?${qs}` : ""}`);
  },

  getBookmarks(page = 1, limit = 20) {
    return apiRequest<{
      items: Array<{ bookmarkId: string; savedAt: string; article: NewsArticle }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/news/bookmarks?page=${page}&limit=${limit}`);
  },

  bookmarkArticle(articleId: string) {
    return apiRequest<{ bookmarked: boolean }>(
      `/news/${encodeURIComponent(articleId)}/bookmark`,
      { method: "POST" }
    );
  },

  removeBookmark(articleId: string) {
    return apiRequest<{ bookmarked: boolean }>(
      `/news/${encodeURIComponent(articleId)}/bookmark`,
      { method: "DELETE" }
    );
  },

  getMySubmissions() {
    return apiRequest<NewsSubmission[]>("/news/submissions");
  },

  createSubmission(payload: {
    title: string;
    category: string;
    summary: string;
    content: string;
    submitNow: boolean;
    coverImageFile?: File | null;
  }) {
    if (payload.coverImageFile) {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("category", payload.category);
      formData.append("summary", payload.summary);
      formData.append("content", payload.content);
      formData.append("submitNow", String(payload.submitNow));
      formData.append("coverImage", payload.coverImageFile);
      return apiRequest<NewsSubmission>("/news/submissions", {
        method: "POST",
        body: formData,
      });
    }
    return apiRequest<NewsSubmission>("/news/submissions", {
      method: "POST",
      body: JSON.stringify({
        title: payload.title,
        category: payload.category,
        summary: payload.summary,
        content: payload.content,
        submitNow: payload.submitNow,
      }),
    });
  },

  updateSubmission(
    articleId: string,
    payload: {
      title?: string;
      category?: string;
      summary?: string;
      content?: string;
      submitNow?: boolean;
      coverImageFile?: File | null;
    }
  ) {
    if (payload.coverImageFile) {
      const formData = new FormData();
      if (payload.title !== undefined) formData.append("title", payload.title);
      if (payload.category !== undefined) formData.append("category", payload.category);
      if (payload.summary !== undefined) formData.append("summary", payload.summary);
      if (payload.content !== undefined) formData.append("content", payload.content);
      if (payload.submitNow !== undefined) formData.append("submitNow", String(payload.submitNow));
      formData.append("coverImage", payload.coverImageFile);
      return apiRequest<NewsSubmission>(
        `/news/submissions/${encodeURIComponent(articleId)}`,
        {
          method: "PATCH",
          body: formData,
        }
      );
    }
    return apiRequest<NewsSubmission>(
      `/news/submissions/${encodeURIComponent(articleId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          title: payload.title,
          category: payload.category,
          summary: payload.summary,
          content: payload.content,
          submitNow: payload.submitNow,
        }),
      }
    );
  },

  submitForApproval(articleId: string) {
    return apiRequest<NewsSubmission>(
      `/news/submissions/${encodeURIComponent(articleId)}/submit`,
      { method: "POST" }
    );
  },
};

