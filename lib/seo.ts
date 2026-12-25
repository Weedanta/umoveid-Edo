/**
 * Structured data. PRD 17.3.
 *
 * Emitted as JSON-LD script tags rather than microdata, so the markup
 * stays readable and the schema can be assembled from the same objects
 * the page already rendered.
 */

import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import type { FaqItem } from "@/lib/content/faq";
import type { Vehicle } from "@/lib/types";

function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

  const rawUrl =
    envUrl || (vercelUrl ? `https://${vercelUrl}` : "") || "https://umove.id";

  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return rawUrl;
  }
  return `https://${rawUrl}`;
}

export const SITE_URL = getSiteUrl();

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: "U-Move",
    description:
      "Premium car rental, private driver and airport transfer across Bali.",
    url: SITE_URL,
    telephone: "+62-821-4545-2390",
    priceRange: "Rp Rp Rp",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kuta",
      addressRegion: "Bali",
      postalCode: "80361",
      addressCountry: "ID",
    },
    areaServed: { "@type": "AdministrativeArea", name: "Bali" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday",
      ],
      opens: "07:00",
      closes: "22:00",
    },
    sameAs: ["https://instagram.com/umove.id"],
  };
}

export function faqSchema(items: FaqItem[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question[locale],
      acceptedAnswer: { "@type": "Answer", text: item.answer[locale] },
    })),
  };
}

export function vehicleSchema(
  vehicle: Vehicle,
  locale: Locale,
  image: string,
  dailyRate: number,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${vehicle.brand} ${vehicle.model}`,
    description:
      locale === "id" ? vehicle.description_id : vehicle.description_en,
    image,
    brand: { "@type": "Brand", name: vehicle.brand },
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: dailyRate,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/${locale}/fleet/${vehicle.slug}`,
      priceValidUntil: new Date(Date.now() + 90 * 86_400_000)
        .toISOString()
        .slice(0, 10),
    },
  };
}

export function breadcrumbSchema(
  trail: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

/**
 * Canonical and reciprocal hreflang for a path. PRD 17.3.
 *
 * Each language is canonical to itself. Pointing the Indonesian pages at
 * the English ones tells Google to drop them from Indonesian results.
 */
export function alternates(locale: string, path: string) {
  const clean = path === "/" ? "" : path;
  return {
    canonical: `${SITE_URL}/${locale}${clean}`,
    languages: {
      en: `${SITE_URL}/en${clean}`,
      id: `${SITE_URL}/id${clean}`,
      "x-default": `${SITE_URL}/en${clean}`,
    },
  };
}

/** Cars that have their own share image in `public/og`. */
const SHARE_IMAGES = new Set([
  "denza-d9",
  "toyota-alphard",
  "toyota-hiace-premio",
  "toyota-fortuner-gr-sport",
  "toyota-innova-zenix",
]);

/**
 * What a link to the site looks like in WhatsApp, Instagram or Google.
 *
 * The layout sets this once. Title and description are left out so that
 * Next fills in each page's own. Metadata does not merge deeply, so a
 * page that wants a different image has to return this whole object.
 *
 * The images are ready-made JPEGs under 200 KB. Next can draw them on
 * the fly, but only as PNG, and a photo that size is over a megabyte,
 * which risks WhatsApp showing the link without a picture.
 */
export function shareCard(
  locale: Locale,
  vehicle?: Pick<Vehicle, "slug" | "brand" | "model">,
): Pick<Metadata, "openGraph" | "twitter"> {
  const id = locale === "id";
  const car = vehicle && SHARE_IMAGES.has(vehicle.slug) ? vehicle : undefined;
  const image = {
    url: `/og/${car?.slug ?? "site"}-${locale}.jpg`,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: car
      ? `${car.brand} ${car.model}, U-Move Bali`
      : id
        ? "U-Move, sewa mobil di Bali"
        : "U-Move, car rental in Bali",
  };

  return {
    openGraph: {
      type: "website",
      siteName: "U-Move",
      url: "./",
      locale: id ? "id_ID" : "en_US",
      alternateLocale: id ? "en_US" : "id_ID",
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}
