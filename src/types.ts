// This is what API is returning for each pet
export interface Pet {
  url: string;
  title: string;
  description: string;
  created: string;
}

// The four sort options available
export type SortOption =
  | "name-asc"
  | "name-desc"
  | "date-newest"
  | "date-oldest";
