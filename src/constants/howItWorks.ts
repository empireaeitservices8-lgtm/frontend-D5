import {
  UserRoundPlus,
  Search,
  FileCheck,
  PartyPopper,
  Building2,
  ClipboardList,
  UsersRound,
  Handshake,
  type LucideIcon,
} from "lucide-react";

export interface WorkflowStep {
  id: number;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const jobSeekerSteps: WorkflowStep[] = [
  {
    id: 1,
    title: "Create Your Profile",
    description:
      "Build your professional profile by adding your qualifications, experience, certifications and healthcare skills.",
    icon: UserRoundPlus,
  },
  {
    id: 2,
    title: "Discover Opportunities",
    description:
      "Explore healthcare job openings and find opportunities that match your specialty, experience and preferences.",
    icon: Search,
  },
  {
    id: 3,
    title: "Apply for Jobs",
    description:
      "Apply directly to suitable job openings and track the progress of your applications from your dashboard.",
    icon: FileCheck,
  },
  {
    id: 4,
    title: "Get Hired",
    description:
      "Connect with healthcare employers, attend interviews and take the next step in your professional journey.",
    icon: PartyPopper,
  },
];

export const employerSteps: WorkflowStep[] = [
  {
    id: 1,
    title: "Register Organisation",
    description:
      "Create your organisation's profile and submit the required information for employer verification.",
    icon: Building2,
  },
  {
    id: 2,
    title: "Post Job Openings",
    description:
      "Publish healthcare vacancies with detailed job descriptions, qualifications and hiring requirements.",
    icon: ClipboardList,
  },
  {
    id: 3,
    title: "Discover Talent",
    description:
      "Explore professional profiles, review applications and shortlist candidates who match your requirements.",
    icon: UsersRound,
  },
  {
    id: 4,
    title: "Hire Professionals",
    description:
      "Communicate with shortlisted candidates, manage interviews and complete your recruitment process.",
    icon: Handshake,
  },
];