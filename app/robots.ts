import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Crawl rules. PRD 17.3.
 *
 * The catalog and every marketing page is open. Three things are shut:
 * the admin panel, the API surface, and the two flows whose URLs carry
 * either a private booking code or a set of throwaway search parameters
 * that would fill the index with near duplicate pages.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/en/booking", "/id/booking", "/en/search", "/id/search"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
