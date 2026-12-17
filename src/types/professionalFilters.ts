export interface ProfessionalFilterValues {
  search: string;
  location: string;
  specialty: string;
  qualification: string;
  minExperience: string;
  availability: string;
  minRating: string;
  verifiedOnly: boolean;
}

export type ProfessionalSortOption =
  | "HIGHEST_RATED"
  | "MOST_EXPERIENCED"
  | "NAME_ASC"
  | "NAME_DESC"
  | "VERIFIED_FIRST";

export const defaultProfessionalFilters: ProfessionalFilterValues = {
  search: "",
  location: "",
  specialty: "",
  qualification: "",
  minExperience: "",
  availability: "",
  minRating: "",
  verifiedOnly: false,
};