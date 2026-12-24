import type { Copy } from "@/lib/i18n";

export interface CharterRoute {
  id: string;
  city: Copy;
  /** In rupiah, for the whole Denza D9. */
  price: number;
}

/**
 * Private charters off the island, in a Denza D9 with a driver.
 *
 * Cities and prices are the ones published on U-Move's Instagram on
 * 7 September. Update both places together.
 */
export const charterRoutes: CharterRoute[] = [
  { id: "malang", city: { en: "Malang", id: "Malang" }, price: 14_000_000 },
  { id: "surabaya", city: { en: "Surabaya", id: "Surabaya" }, price: 14_000_000 },
  { id: "semarang", city: { en: "Semarang", id: "Semarang" }, price: 15_000_000 },
  { id: "bandung", city: { en: "Bandung", id: "Bandung" }, price: 17_000_000 },
  { id: "jakarta", city: { en: "Jakarta", id: "Jakarta" }, price: 17_500_000 },
];
