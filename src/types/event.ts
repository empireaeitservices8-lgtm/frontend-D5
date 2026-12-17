export type EventType =
  | "CONFERENCE"
  | "WORKSHOP"
  | "WEBINAR"
  | "COURSE";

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
  location: string;
  duration: string;
  price: number;
  currency: string;
  certificateProvided: boolean;
  registrationOpen: boolean;
  isFeatured: boolean;
}