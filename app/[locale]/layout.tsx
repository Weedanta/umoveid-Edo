import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { Toaster } from "@/components/ui/sonner";
import { MotionRoot } from "@/components/motion/motion-root";
import { fontVariables } from "@/app/fonts";
import { isLocale, locales, t } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

/** Both languages are pre-rendered at build time. PRD 11.3. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "U-Move | Premium Car Rental and Private Driver in Bali",
    template: "%s | U-Move",
  },
  description:
    "Chauffeured Denza D9, Alphard, Hiace and Fortuner across Bali. Real photos, published rates, and availability you can check by date before you book.",
  keywords: [
    "car rental bali",
    "private driver bali",
    "denza d9 rental bali",
    "alphard rental bali",
    "ngurah rai airport transfer",
  ],
  openGraph: {
    type: "website",
    siteName: "U-Move",
    locale: "en_US",
    alternateLocale: "id_ID",
    title: "U-Move | Moving You Better",
    description:
      "Premium chauffeured travel in Bali. Transparent pricing, real fleet photos, live availability.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  width: "device-width",
  initialScale: 1,
  /* Zoom stays enabled. Disabling it fails WCAG and breaks the site for
     anyone who needs to enlarge a price table. */
  maximumScale: 5,
};

/**
 * Root layout for the public site.
 *
 * This owns `<html>` rather than a layout above it, which is the whole
 * point: `lang` has to read `id` on the Indonesian pages. A single root
 * layout at `app/` can never see the locale segment, so `/id` shipped
 * fully Indonesian copy inside `<html lang="en">` — screen readers then
 * pronounce Indonesian with English rules, and the attribute
 * contradicts the hreflang. `/admin` carries its own root layout for
 * the same reason, and `/` is redirected in `next.config.ts`.
 */
export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      className={`${fontVariables} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <MotionRoot />

        {/* First stop for a keyboard or screen-reader visitor. Without
            it every page costs a dozen tabs through the header before
            the content starts. WCAG 2.4.1. */}
        <a
          href="#main"
          className="bg-primary text-primary-foreground focus-visible:ring-ring sr-only z-[100] rounded-lg px-4 py-2 text-sm font-semibold focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:ring-2"
        >
          {t(locale, {
            en: "Skip to content",
            id: "Lewati ke konten",
          })}
        </a>

        <div className="flex min-h-full flex-col">
          <SiteHeader locale={locale} />
          {/* Header is fixed, so the first section owns its own top padding. */}
          <main id="main" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} />
          <WhatsAppFab locale={locale} />
        </div>

        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
