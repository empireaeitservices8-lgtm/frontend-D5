import { apiRequest } from "@/lib/api";

export interface SupportTicketMessageDto {
  id: string;
  senderName: string;
  message: string;
  isAdminReply: boolean;
  createdAt: string;
}

export interface SupportTicketDto {
  id: string;
  contactName: string;
  contactEmail: string;
  category: string;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  messages: SupportTicketMessageDto[];
}

export const supportService = {
  async listMyTickets() {
    const res = await apiRequest<SupportTicketDto[]>("/support/tickets");
    return res.data;
  },

  async createTicket(payload: {
    category: string;
    subject: string;
    message: string;
    priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  }) {
    const res = await apiRequest<SupportTicketDto>("/support/tickets", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async replyToTicket(ticketId: string, message: string) {
    const res = await apiRequest<SupportTicketDto>(
      `/support/tickets/${encodeURIComponent(ticketId)}/messages`,
      {
        method: "POST",
        body: JSON.stringify({ message }),
      }
    );
    return res.data;
  },
};

