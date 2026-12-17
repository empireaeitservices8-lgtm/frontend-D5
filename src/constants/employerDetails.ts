import { featuredEmployers } from "@/constants/featuredEmployers";

import type {
  DetailedEmployer,
  EmployerDetailsData,
} from "@/types/employerDetails";

import type { Employer } from "@/types/employer";

function createEmployerDetails(
  employer: Employer
): EmployerDetailsData {
  return {
    description: `${employer.name} is featured in our demonstration healthcare employer directory. This profile showcases how healthcare organisations can present their services, departments, workplace culture and career opportunities on D5 Connect.`,

    address: employer.location,

    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${employer.name}, ${employer.location}`
    )}`,

    departments: [
      "General Medicine",
      "Cardiology",
      "Neurology",
      "Orthopaedics",
      "Emergency Medicine",
      "Critical Care",
      "Nursing",
      "Pharmacy",
      "Laboratory Services",
      "Hospital Administration",
    ],

    specialties: [
      "Patient Care",
      "Clinical Services",
      "Diagnostic Services",
      "Emergency Care",
      "Healthcare Management",
      "Rehabilitation",
    ],

    benefits: [
      "Competitive Salary",
      "Health Insurance",
      "Paid Annual Leave",
      "Professional Development",
      "Training Programmes",
      "Employee Welfare",
    ],

    workplaceCulture:
      "A collaborative and supportive healthcare workplace that values professional development, teamwork, ethical practices and patient-centred care.",
  };
}

export const detailedEmployers: DetailedEmployer[] =
  featuredEmployers.map((employer) => ({
    ...employer,
    details: createEmployerDetails(employer),
  }));

export function getEmployerById(id: string) {
  return detailedEmployers.find(
    (employer) => employer.id === id
  );
}