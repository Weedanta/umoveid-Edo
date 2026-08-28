import type { MetadataRoute } from "next";
import { getVehicles } from "@/lib/data/repo";
import { SITE_URL } from "@/lib/seo";
import { locales, SERVICE_SLUGS } from "@/lib/i18n";

/**
 * Dynamic sitemap. PRD 17.3.
 *
 * Vehicle URLs are read from the catalog rather than listed by hand, so
 * a model the admin publishes tomorrow is in the sitemap on the next
 * revalidation without anyone editing this file.
 *
 * Every entry carries the reciprocal hreflang set, because a bilingual
 * site that lists both language versions without linking them is read
 * by a crawler as two competing pages rather than one page in two
 * languages.
 */
export const revalidate = 3600;

interface Entry {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}

const STATIC_ENTRIES: Entry[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/fleet", priority: 0.9, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const vehicles = await getVehicles();
  const lastModified = new Date();

  const entries: Entry[] = [
    ...STATIC_ENTRIES,
    ...SERVICE_SLUGS.map((slug) => ({
      path: `/services/${slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
    })),
    ...vehicles.map((vehicle) => ({
      path: `/fleet/${vehicle.slug}`,
      priority: 0.8,
      changeFrequency: "weekly" as const,
    })),
  ];

  return entries.flatMap((entry) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${entry.path}`,
      lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: {
        languages: {
          en: `${SITE_URL}/en${entry.path}`,
          id: `${SITE_URL}/id${entry.path}`,
          "x-default": `${SITE_URL}/en${entry.path}`,
        },
      },
    })),
  );
}
