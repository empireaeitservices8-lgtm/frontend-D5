export interface Education {
  id?: string;
  degree: string;
  institution: string;
  specialization: string;
  graduationYear: number;
}

export interface WorkExperience {
  id?: string;
  organization: string;
  designation: string;
  startDate: string;
  endDate: string | null;
  currentlyWorking: boolean;
  responsibilities: string;
}

export interface Certification {
  id?: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string | null;
}

export interface ProfessionalRegistration {
  id?: string;
  councilName: string;
  registrationNumber: string;
  registrationDate: string;
  expiryDate: string | null;
}

export interface ProfileLanguage {
  id?: string;
  language: string;
  proficiency: string;
}

export interface CareerPreferences {
  preferredLocation: string;
  preferredJobType: string;
  expectedSalary: number | null;
  availability: string;
  willingToRelocate: boolean;
}

export type VerificationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED";

export interface JobSeekerProfile {
  id?: string;
  userId?: string;

  fullName: string;
  email: string;
  phone: string;
  profileImage: string;

  city: string;
  state: string;
  country: string;

  designation: string;
  specialty: string;
  experienceYears: number;
  professionalSummary: string;

  education: Education[];
  workExperience: WorkExperience[];
  skills: string[];
  certifications: Certification[];
  registrations: ProfessionalRegistration[];
  languages: ProfileLanguage[];

  careerPreferences: CareerPreferences;

  visibleToEmployers: boolean;
  showContactDetails: boolean;
  openToWork: boolean;

  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  profileCompletion?: number;

  createdAt?: string;
  updatedAt?: string;
}

export type UpdateProfilePayload = Partial<
  Pick<
    JobSeekerProfile,
    | "fullName"
    | "phone"
    | "city"
    | "state"
    | "country"
    | "designation"
    | "specialty"
    | "experienceYears"
    | "professionalSummary"
    | "education"
    | "workExperience"
    | "skills"
    | "certifications"
    | "registrations"
    | "languages"
    | "visibleToEmployers"
    | "showContactDetails"
    | "openToWork"
  >
> & {
  careerPreferences?: Partial<CareerPreferences>;
};

export const emptyProfile: JobSeekerProfile = {
  fullName: "",
  email: "",
  phone: "",
  profileImage: "",

  city: "",
  state: "",
  country: "India",

  designation: "",
  specialty: "",
  experienceYears: 0,
  professionalSummary: "",

  education: [],
  workExperience: [],
  skills: [],
  certifications: [],
  registrations: [],
  languages: [],

  careerPreferences: {
    preferredLocation: "",
    preferredJobType: "",
    expectedSalary: null,
    availability: "",
    willingToRelocate: false,
  },

  visibleToEmployers: false,
  showContactDetails: false,
  openToWork: false,

  isVerified: false,
  verificationStatus: "PENDING",
  profileCompletion: 0,
};

export const getProfileCompletion = (
  profile: JobSeekerProfile
): number => {
  return profile.profileCompletion ?? 0;
};