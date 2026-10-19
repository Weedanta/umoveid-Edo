import { Geist, Geist_Mono } from "next/font/google";

/**
 * The site has two root layouts — one per language under `[locale]`,
 * one for `/admin` — because `<html lang>` has to be able to say `id`
 * on the Indonesian pages. Both need the same faces, and `next/font`
 * dedupes by module, so they are declared once here rather than twice.
 *
 * One family for the whole site. Geist was drawn for screens at both
 * ends of the scale, so a 5rem headline and a 17px paragraph stay in
 * the same voice without a second face to download.
 */
export const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

/* Every figure: prices, dates, plate numbers, the ledger row numbers.
   Monospaced by construction, so a price column never shuffles as the
   digits change. */
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/** The class list every `<html>` on the site carries. */
export const fontVariables = `${geist.variable} ${geistMono.variable}`;
