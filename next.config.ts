import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* The bare root has no content of its own. English is the default
     because every piece of U-Move brand material is written in English
     and the primary persona is a foreign visitor. PRD 1.5.

     This lives here rather than in an `app/page.tsx` because the public
     site's root layout is `app/[locale]/layout.tsx` — that is what lets
     `<html lang>` say `id` on the Indonesian pages — and a page at
     `app/page.tsx` would have no root layout above it. */
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  images: {
    // Fleet photography is local until the real shoot from PRD Phase 0
    // lands in Supabase Storage. The Unsplash host that used to sit here
    // is gone with the placeholder galleries: reaching a third party to
    // render a product page meant 500s and 504s from the optimizer
    // whenever it could not, in the middle of the booking funnel.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
    formats: ["image/avif", "image/webp"],
    // Next 16 defaults this allowlist to [75] and silently coerces
    // anything else down to the nearest entry. 90 is here for the hero
    // photograph, which is full bleed at 2048px and the one image on
    // the site where compression noise is visible.
    qualities: [75, 90],
  },
  experimental: {
    // Keeps the Sora/Inter CSS out of the critical path duplication.
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
