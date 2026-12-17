
import type { JobSeekerProfile } from "@/types/profile";

export function getProfileCompletion(profile: JobSeekerProfile) {
  const sections = [
    {
      label: "Personal Information",
      weight: 20,
      completed: Boolean(
        profile.fullName.trim() &&
        profile.email.trim() &&
        profile.phone.trim() &&
        profile.city.trim() &&
        profile.state.trim()
      ),
    },
    {
      label: "Professional Information",
      weight: 20,
      completed: Boolean(
        profile.designation.trim() &&
        profile.specialty.trim() &&
        typeof profile.experienceYears === "number" &&
        profile.experienceYears >= 0 &&
        profile.professionalSummary.trim()
      ),
    },
    {
      label: "Education",
      weight: 20,
      completed: profile.education.some(
        (item) =>
          item.degree.trim() &&
          item.institution.trim() &&
          Number.isFinite(item.graduationYear) &&
          item.graduationYear > 0
      ),
    },
    {
      label: "Professional Skills",
      weight: 15,
      completed: profile.skills.some((skill) => skill.trim()),
    },
    {
      label: "Languages",
      weight: 10,
      completed: profile.languages.some(
        (item) => item.language.trim() && item.proficiency
      ),
    },
    {
      label: "Career Preferences",
      weight: 15,
      completed: Boolean(
        profile.careerPreferences.preferredLocation.trim() &&
        profile.careerPreferences.preferredJobType &&
        profile.careerPreferences.availability
      ),
    },
  ];

  const percentage = sections.reduce(
    (total, section) =>
      total + (section.completed ? section.weight : 0),
    0
  );

  return {
    percentage,
    sections,
    completedSections: sections.filter(
      (section) => section.completed
    ).length,
    totalSections: sections.length,
  };
}
