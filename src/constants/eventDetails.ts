import { featuredEvents } from "@/constants/featuredEvents";
import type { HealthcareEvent } from "@/types/event";

export interface EventAgendaItem {
  title: string;
  description: string;
}

export interface DetailedEvent extends HealthcareEvent {
  details: {
    about: string;
    learningOutcomes: string[];
    targetAudience: string[];
    agenda: EventAgendaItem[];
    requirements: string[];
    organizerDescription: string;
  };
}

function createEventDetails(
  event: HealthcareEvent
): DetailedEvent {
  return {
    ...event,

    details: {
      about: `${event.description} This demonstration event is designed to support healthcare professionals in expanding their knowledge, developing relevant skills and connecting with the healthcare community.`,

      learningOutcomes: [
        "Explore current developments in healthcare.",
        "Develop relevant professional knowledge.",
        "Understand industry practices and challenges.",
        "Connect with healthcare professionals.",
        "Identify professional development opportunities.",
      ],

      targetAudience: [
        "Doctors and medical professionals",
        "Nurses and nursing professionals",
        "Allied healthcare professionals",
        "Healthcare administrators",
        "Healthcare students and graduates",
      ],

      agenda: [
        {
          title: "Introduction and Welcome",
          description:
            "Introduction to the programme and learning objectives.",
        },
        {
          title: "Expert Learning Session",
          description:
            "Explore relevant healthcare topics and professional practices.",
        },
        {
          title: "Interactive Discussion",
          description:
            "Participate in discussions and knowledge-sharing activities.",
        },
        {
          title: "Questions and Closing Session",
          description:
            "Review key learning outcomes and conclude the programme.",
        },
      ],

      requirements: [
        "Complete event registration before attending.",
        "Provide accurate participant information.",
        event.mode === "ONLINE"
          ? "A stable internet connection and compatible device."
          : "Follow the organizer's venue and attendance instructions.",
      ],

      organizerDescription:
        `${event.organizer} is listed as the organizer of this demonstration healthcare event.`,
    },
  };
}

export const detailedEvents: DetailedEvent[] =
  featuredEvents.map(createEventDetails);

export function getEventById(id: string) {
  return detailedEvents.find(
    (event) => event.id === id
  );
}