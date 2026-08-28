import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Placeholder fleet photography. Swap for Supabase Storage once the
    // real shoot from PRD Phase 0 lands.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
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
