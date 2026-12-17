export interface EmployerFilterValues {
  search: string;
  location: string;
  organizationType: string;
  verifiedOnly: boolean;
  hiringOnly: boolean;
}

export type EmployerSortOption =
  | "NAME_ASC"
  | "NAME_DESC"
  | "MOST_JOBS"
  | "VERIFIED_FIRST";

export const defaultEmployerFilters: EmployerFilterValues = {
  search: "",
  location: "",
  organizationType: "",
  verifiedOnly: false,
  hiringOnly: false,
};