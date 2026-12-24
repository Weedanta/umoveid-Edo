/** The services the search form offers, in tab order. */
export const SEARCH_SERVICES = [
  "with_driver",
  "self_drive",
  "airport_transfer",
  "long_term",
] as const;

export type SearchService = (typeof SEARCH_SERVICES)[number];

export function isSearchService(value: unknown): value is SearchService {
  return (SEARCH_SERVICES as readonly unknown[]).includes(value);
}

/** The two that are searched by date and booked on the site. */
export type RentalService = Extract<SearchService, "with_driver" | "self_drive">;

export function isRentalService(value: SearchService): value is RentalService {
  return value === "with_driver" || value === "self_drive";
}
