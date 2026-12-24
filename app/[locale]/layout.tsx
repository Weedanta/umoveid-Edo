import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { Toaster } from "@/components/ui/sonner";
import { fontVariables } from "@/app/fonts";
import { isLocale, locales, t } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

/** Both languages are pre-rendered at build time. PRD 11.3. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const id = (await params).locale === "id";
  const title = id
    ? "U-Move | Sewa Mobil Premium dan Sopir Pribadi di Bali"
    : "U-Move | Premium Car Rental and Private Driver in Bali";
  const description = id
    ? "Denza D9, Alphard, Hiace, Fortuner, dan Innova Zenix di seluruh Bali. Tarif terbuka dan ketersediaan yang bisa dicek per tanggal."
    : "Denza D9, Alphard, Hiace, Fortuner and Innova Zenix across Bali. Published rates and availability you can check by date.";

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s | U-Move" },
    description,
    openGraph: {
      type: "website",
      siteName: "U-Move",
      locale: id ? "id_ID" : "en_US",
      alternateLocale: id ? "en_US" : "id_ID",
      title: "U-Move | Moving You Better",
      description,
    },
    robots: { index: true, follow: true },
  };
}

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
 * fully Indonesian copy inside `<html lang="en">`. Screen readers then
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

        {/* Top, because the bottom edge holds the booking button on phones. */}
        <Toaster
          position="top-center"
          offset={{ top: 96 }}
          mobileOffset={{ top: 88 }}
        />
      </body>
    </html>
  );
}
