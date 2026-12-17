import { API_URL, apiRequest } from "@/lib/api";

import type {
  HealthcareEvent,
  EventType,
  EventMode,
} from "@/types/event";

import type {
  EventRegistration,
  EventRegistrationStatus,
  EventRegistrationSummary,
  RegisterEventPayload,
} from "@/types/eventRegistration";

interface EventFilters {
  search?: string;
  category?: EventType;
  mode?: EventMode;
  freeOnly?: boolean;
  certificateOnly?: boolean;
  page?: number;
  limit?: number;
}

interface RegistrationFilters {
  status?: EventRegistrationStatus;
  page?: number;
  limit?: number;
}

interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface RegistrationDetails extends EventRegistration {
  certificateCode?: string;
  certificateIssuedAt?: string;
  event: HealthcareEvent;
}

interface EventCertificate {
  id: string;
  eventId: string;
  registrationId: string;
  eventTitle: string;
  issuedAt: string;
}

function createQuery(filters: object) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(
    ([key, value]) => {
      if (
        value !== undefined &&
        value !== ""
      ) {
        params.set(key, String(value));
      }
    }
  );

  const query = params.toString();

  return query ? `?${query}` : "";
}

export const eventRegistrationService = {
  // Discover events

  getEvents(filters: EventFilters = {}) {
    return apiRequest<
      PaginatedResult<HealthcareEvent>
    >(
      `/job-seeker/events${createQuery(filters)}`
    );
  },

  // Event details

  getEventDetails(eventId: string) {
    return apiRequest<HealthcareEvent>(
      `/job-seeker/events/${encodeURIComponent(eventId)}`
    );
  },

  // Registration summary

  getSummary() {
    return apiRequest<EventRegistrationSummary>(
      "/job-seeker/events/summary"
    );
  },

  // Register for an event

  registerForEvent(payload: RegisterEventPayload) {
    return apiRequest<EventRegistration>(
      "/job-seeker/event-registrations",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // My registrations

  getRegistrations(
    filters: RegistrationFilters = {}
  ) {
    return apiRequest<
      PaginatedResult<RegistrationDetails>
    >(
      `/job-seeker/event-registrations${createQuery(filters)}`
    );
  },

  // Registration details

  getRegistrationDetails(
    registrationId: string
  ) {
    return apiRequest<RegistrationDetails>(
      `/job-seeker/event-registrations/${encodeURIComponent(registrationId)}`
    );
  },

  // Cancel registration

  cancelRegistration(
    registrationId: string
  ) {
    return apiRequest<EventRegistration>(
      `/job-seeker/event-registrations/${encodeURIComponent(registrationId)}/cancel`,
      {
        method: "PATCH",
      }
    );
  },

  // Get certificates

  getCertificates() {
    return apiRequest<EventCertificate[]>(
      "/job-seeker/event-certificates"
    );
  },

  // Download certificate

  async downloadCertificate(
    certificateId: string
  ) {
    const response = await fetch(
      `${API_URL}/job-seeker/event-certificates/${encodeURIComponent(certificateId)}/download`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(
        "Unable to download certificate."
      );
    }

    return response.blob();
  },

  // Discover courses
  getCourses(filters: {
    search?: string;
    category?: string;
    mode?: EventMode;
    freeOnly?: boolean;
    page?: number;
    limit?: number;
  } = {}) {
    return apiRequest<
      PaginatedResult<{
        id: string;
        title: string;
        description: string;
        category: string;
        instructorName: string;
        duration: string;
        mode: EventMode;
        price: number;
        currency: string;
        certificateProvided: boolean;
        enrolledCount: number;
      }>
    >(`/job-seeker/courses${createQuery(filters)}`);
  },

  // Enroll in a course
  enrollInCourse(courseId: string) {
    return apiRequest<{ id: string; courseId: string; status: string }>(
      "/job-seeker/course-enrollments",
      {
        method: "POST",
        body: JSON.stringify({ courseId }),
      }
    );
  },

  // My course enrollments
  getMyCourseEnrollments() {
    return apiRequest<
      Array<{
        id: string;
        courseId: string;
        status: string;
        enrolledAt: string;
        completedAt?: string | null;
        certificateCode?: string | null;
        course: {
          id: string;
          title: string;
          category: string;
          instructorName: string;
          duration: string;
          mode: EventMode;
          price: number;
          currency: string;
          certificateProvided: boolean;
        };
      }>
    >("/job-seeker/course-enrollments");
  },
};