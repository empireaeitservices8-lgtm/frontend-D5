import type {
  Conversation,
} from "@/types/message";

export function createDemoConversations(): Conversation[] {
  const now = Date.now();

  function minutesAgo(minutes: number) {
    return new Date(
      now - minutes * 60 * 1000
    ).toISOString();
  }

  return [
    {
      id: "demo-conversation-001",

      participant: {
        id: "demo-recruiter-001",
        name: "Recruitment Team",
        initials: "RT",
        designation: "Healthcare Recruiter",
        organization: "Demo Healthcare Hospital",
        type: "EMPLOYER",
        isVerified: false,
      },

      unreadCount: 2,

      createdAt: minutesAgo(120),
      updatedAt: minutesAgo(15),

      messages: [
        {
          id: "demo-message-001",
          conversationId: "demo-conversation-001",
          sender: "OTHER",
          content:
            "Hello! Thank you for your interest in our healthcare career opportunities.",
          createdAt: minutesAgo(120),
          readAt: minutesAgo(110),
        },
        {
          id: "demo-message-002",
          conversationId: "demo-conversation-001",
          sender: "SELF",
          content:
            "Thank you. I would like to know more about the available positions.",
          createdAt: minutesAgo(100),
        },
        {
          id: "demo-message-003",
          conversationId: "demo-conversation-001",
          sender: "OTHER",
          content:
            "We have opportunities across several healthcare departments.",
          createdAt: minutesAgo(30),
        },
        {
          id: "demo-message-004",
          conversationId: "demo-conversation-001",
          sender: "OTHER",
          content:
            "Could you please share your preferred specialty and availability?",
          createdAt: minutesAgo(15),
        },
      ],
    },

    {
      id: "demo-conversation-002",

      participant: {
        id: "demo-recruiter-002",
        name: "HR Department",
        initials: "HR",
        designation: "Human Resources",
        organization: "Demo Medical Centre",
        type: "EMPLOYER",
        isVerified: false,
      },

      unreadCount: 1,

      createdAt: minutesAgo(300),
      updatedAt: minutesAgo(60),

      messages: [
        {
          id: "demo-message-005",
          conversationId: "demo-conversation-002",
          sender: "OTHER",
          content:
            "Hello! We would like to discuss a potential career opportunity with you.",
          createdAt: minutesAgo(60),
        },
      ],
    },

    {
      id: "demo-conversation-003",

      participant: {
        id: "demo-recruiter-003",
        name: "Talent Acquisition Team",
        initials: "TA",
        designation: "Talent Acquisition",
        organization: "Demo Health Services",
        type: "EMPLOYER",
        isVerified: false,
      },

      unreadCount: 0,

      createdAt: minutesAgo(1440),
      updatedAt: minutesAgo(1440),

      messages: [
        {
          id: "demo-message-006",
          conversationId: "demo-conversation-003",
          sender: "OTHER",
          content:
            "Welcome to our recruitment network. Feel free to contact us regarding future opportunities.",
          createdAt: minutesAgo(1440),
          readAt: minutesAgo(1400),
        },
      ],
    },
  ];
}