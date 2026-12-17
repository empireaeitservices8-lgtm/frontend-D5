import { featuredJobs } from "@/constants/featuredJobs";

import type {
  JobDetailsData,
  DetailedJob,
} from "@/types/jobDetails";

const nursingDetails: JobDetailsData = {
  description:
    "We are looking for a dedicated and compassionate Staff Nurse to join our healthcare team. The selected candidate will provide high-quality patient care, collaborate with multidisciplinary healthcare professionals and maintain clinical safety standards.",

  department: "Intensive Care Unit",

  vacancies: 5,

  applicationDeadline: "2027-01-31",

  responsibilities: [
    "Provide comprehensive nursing care to patients.",
    "Monitor patient vital signs and clinical conditions.",
    "Administer medications as prescribed by physicians.",
    "Maintain accurate patient records and documentation.",
    "Collaborate with doctors and other healthcare professionals.",
    "Follow infection control and patient safety protocols.",
  ],

  qualifications: [
    "B.Sc Nursing or General Nursing and Midwifery (GNM).",
    "Relevant clinical nursing experience.",
    "Strong communication and interpersonal skills.",
    "Ability to work in rotational shifts.",
  ],

  certifications: [
    "Valid State Nursing Council registration.",
    "Basic Life Support (BLS) certification preferred.",
    "Advanced Cardiac Life Support (ACLS) preferred.",
  ],

  skills: [
    "Patient Care",
    "Critical Care",
    "Clinical Documentation",
    "Medication Administration",
    "Communication",
    "Teamwork",
  ],

  benefits: [
    "Competitive salary package",
    "Health insurance",
    "Paid annual leave",
    "Professional development opportunities",
    "Employee welfare programmes",
  ],

  employerDescription:
    "A healthcare organisation focused on patient-centred care, clinical excellence and professional development.",
};

const physicianDetails: JobDetailsData = {
  description:
    "We are seeking a qualified General Physician to provide comprehensive medical consultations, diagnosis, treatment and preventive healthcare services.",

  department: "General Medicine",

  vacancies: 2,

  applicationDeadline: "2027-01-31",

  responsibilities: [
    "Conduct medical consultations and patient examinations.",
    "Diagnose and manage medical conditions.",
    "Prescribe appropriate treatments and medications.",
    "Maintain accurate clinical records.",
    "Coordinate patient referrals when required.",
  ],

  qualifications: [
    "Recognised MBBS qualification.",
    "Relevant clinical experience.",
    "Strong diagnostic and communication skills.",
  ],

  certifications: [
    "Valid medical registration with the appropriate medical council.",
  ],

  skills: [
    "Clinical Diagnosis",
    "Patient Management",
    "Preventive Healthcare",
    "Medical Documentation",
  ],

  benefits: [
    "Competitive remuneration",
    "Professional development",
    "Health insurance",
    "Paid leave",
  ],

  employerDescription:
    "A healthcare organisation committed to providing quality medical services and supporting clinical professionals.",
};

function getJobDetails(
  job: (typeof featuredJobs)[number]
): JobDetailsData {
  const title = job.title.toLowerCase();

  if (title.includes("nurse")) {
    return nursingDetails;
  }

  if (title.includes("physician")) {
    return physicianDetails;
  }

  return {
    description: `We are seeking a qualified ${job.title} to join our healthcare team. The successful candidate will contribute to professional healthcare services while maintaining quality, safety and ethical standards.`,

    department: job.specialty,

    vacancies: 2,

    applicationDeadline: "2027-01-31",

    responsibilities: [
      "Perform duties relevant to the assigned healthcare role.",
      "Maintain professional and clinical quality standards.",
      "Collaborate with healthcare team members.",
      "Maintain accurate records and documentation.",
      "Follow organisational safety procedures.",
    ],

    qualifications: [
      "Relevant recognised professional qualification.",
      `Experience requirements: ${job.experience}.`,
      "Strong communication and teamwork skills.",
    ],

    certifications: [
      "Relevant professional registration or licence where applicable.",
    ],

    skills: [
      job.specialty,
      "Communication",
      "Teamwork",
      "Documentation",
      "Professional Ethics",
    ],

    benefits: [
      "Competitive salary package",
      "Professional development opportunities",
      "Paid annual leave",
    ],

    employerDescription:
      "A healthcare organisation focused on quality services and professional excellence.",
  };
}

export const detailedJobs: DetailedJob[] =
  featuredJobs.map((job) => ({
    ...job,
    details: getJobDetails(job),
  }));

export function getJobById(id: string) {
  return detailedJobs.find((job) => job.id === id);
}