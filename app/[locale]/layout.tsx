import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { isLocale, locales } from "@/lib/i18n";

/** Both languages are pre-rendered at build time. PRD 11.3. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader locale={locale} />
      {/* Header is fixed, so the first section owns its own top padding. */}
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} />
      <WhatsAppFab locale={locale} />
    </div>
  );
}
