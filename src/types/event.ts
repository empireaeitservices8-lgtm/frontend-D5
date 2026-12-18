export type EventType =
  | "CONFERENCE"
  | "WORKSHOP"
  | "WEBINAR"
  | "COURSE"
  | "JOB_FAIR"
  | "HEALTH_FAIR"
  | "SHORT_COURSE";

export type EventMode =
  | "ONLINE"
  | "OFFLINE"
  | "HYBRID";

export interface HealthcareEvent {
  id: string;
  title: string;
  description: string;
  organizer: string;
  category: EventType;
  mode: EventMode;
  image?: string;
  startDate: string;
  endDate?: string;
  registrationDeadline?: string;
  location: string;
  duration: string;
  price: number;
  isFree?: boolean;
  currency: string;
  capacity?: number;
  registeredCount?: number;
  certificateProvided: boolean;
  registrationOpen: boolean;
  isFeatured: boolean;
}