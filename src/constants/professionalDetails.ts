import {
  featuredProfessionals,
} from "@/constants/featuredProfessionals";

import type {
  DetailedProfessional,
  ProfessionalDetailsData,
} from "@/types/professionalDetails";

import type {
  Professional,
} from "@/types/professional";

function createProfessionalDetails(
  professional: Professional
): ProfessionalDetailsData {
  return {
    summary: `${professional.fullName} is a healthcare professional specializing in ${professional.specialty}, with ${professional.experienceYears} years of professional experience. This demonstration profile highlights professional qualifications, clinical skills, career experience and healthcare expertise.`,

    education: professional.qualification
      .split(",")
      .map((degree) => degree.trim())
      .filter(Boolean)
      .map((degree, index) => ({
        id: `education-${index + 1}`,
        degree,
      })),

    experience: [
      {
        id: "experience-1",
        designation: professional.designation,
        organization: "Sample Healthcare Organisation",
        location: professional.location,
        isCurrent: false,
        description:
          "Demonstration experience in healthcare services, professional collaboration, quality improvement and patient-centred care.",
      },
    ],

    certifications: [],

    languages: [
      "English",
      "Malayalam",
    ],

    specializations: [
      professional.specialty,
    ],

    preferredLocations: [
      professional.location,
    ],

    preferredJobTypes: [
      "Full Time",
      "Contract",
    ],

    portfolio: [],

    reviews: [],
  };
}

export const detailedProfessionals:
  DetailedProfessional[] =
    featuredProfessionals.map((professional) => ({
      ...professional,
      details: createProfessionalDetails(
        professional
      ),
    }));

export function getProfessionalById(
  id: string
) {
  return detailedProfessionals.find(
    (professional) => professional.id === id
  );
}