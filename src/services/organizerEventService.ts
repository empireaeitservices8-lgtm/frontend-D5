import { apiRequest } from "@/lib/api";

export interface OrganizerEventRecord {
  id: string;
  title: string;
  description: string;
  organizer: string;
  category: string;
  mode: string;
  status: string;
  startDate: string;
  endDate: string | null;
  registrationDeadline: string | null;
  location: string;
  meetingLink: string | null;
  duration: string;
  price: number;
  currency: string;
  capacity: number | null;
  certificateProvided: boolean;
  bannerImage: string | null;
  isFeatured: boolean;
  registrationsCount: number;
  rejectionReason: string | null;
  cancellationReason: string | null;
}

export interface OrganizerCourseRecord {
  id: string;
  title: string;
  category: string;
  instructorName: string;
  description: string;
  duration: string;
  mode: string;
  price: number;
  currency: string;
  status: string;
  certificateProvided: boolean;
  enrollmentsCount: number;
  rejectionReason: string | null;
}

export const organizerEventService = {
  listMyEvents() {
    return apiRequest<OrganizerEventRecord[]>("/employer/events");
  },

  createEvent(payload: {
    title: string;
    description: string;
    category: string;
    mode: string;
    startDate: string;
    endDate?: string | null;
    registrationDeadline?: string | null;
    location: string;
    meetingLink?: string | null;
    duration: string;
    price: number;
    capacity?: number | null;
    certificateProvided: boolean;
    submitNow: boolean;
    bannerImageFile?: File | null;
  }) {
    if (payload.bannerImageFile) {
      const fd = new FormData();
      fd.append("title", payload.title);
      fd.append("description", payload.description);
      fd.append("category", payload.category);
      fd.append("mode", payload.mode);
      fd.append("startDate", payload.startDate);
      if (payload.endDate) fd.append("endDate", payload.endDate);
      if (payload.registrationDeadline) fd.append("registrationDeadline", payload.registrationDeadline);
      fd.append("location", payload.location);
      if (payload.meetingLink) fd.append("meetingLink", payload.meetingLink);
      fd.append("duration", payload.duration);
      fd.append("price", String(payload.price));
      if (payload.capacity) fd.append("capacity", String(payload.capacity));
      fd.append("certificateProvided", String(payload.certificateProvided));
      fd.append("submitNow", String(payload.submitNow));
      fd.append("bannerImage", payload.bannerImageFile);
      return apiRequest<OrganizerEventRecord>("/employer/events", {
        method: "POST",
        body: fd,
      });
    }

    return apiRequest<OrganizerEventRecord>("/employer/events", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        bannerImageFile: undefined,
      }),
    });
  },

  updateEvent(
    eventId: string,
    payload: Record<string, unknown> & { bannerImageFile?: File | null }
  ) {
    return apiRequest<OrganizerEventRecord>(
      `/employer/events/${encodeURIComponent(eventId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ ...payload, bannerImageFile: undefined }),
      }
    );
  },

  submitEvent(eventId: string) {
    return apiRequest<OrganizerEventRecord>(
      `/employer/events/${encodeURIComponent(eventId)}/submit`,
      { method: "POST" }
    );
  },

  cancelEvent(eventId: string, reason?: string) {
    return apiRequest<OrganizerEventRecord>(
      `/employer/events/${encodeURIComponent(eventId)}/cancel`,
      {
        method: "POST",
        body: JSON.stringify({ reason }),
      }
    );
  },

  getEventRegistrations(eventId: string) {
    return apiRequest<
      Array<{
        id: string;
        status: string;
        registeredAt: string;
        user: { id: string; fullName: string; email: string | null; role: string };
      }>
    >(`/employer/events/${encodeURIComponent(eventId)}/registrations`);
  },

  listMyCourses() {
    return apiRequest<OrganizerCourseRecord[]>("/employer/courses");
  },

  createCourse(payload: {
    title: string;
    category: string;
    instructorName: string;
    description: string;
    duration: string;
    mode: string;
    price: number;
    certificateProvided: boolean;
    submitNow: boolean;
  }) {
    return apiRequest<OrganizerCourseRecord>("/employer/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  submitCourse(courseId: string) {
    return apiRequest<OrganizerCourseRecord>(
      `/employer/courses/${encodeURIComponent(courseId)}/submit`,
      { method: "POST" }
    );
  },
};

