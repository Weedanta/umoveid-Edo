import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

/* Lucide dropped its brand glyphs, so the one social mark the footer
   needs is drawn inline rather than pulling in a second icon package. */
function InstagramMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { Logo } from "@/components/site/logo";
import { serviceItems } from "@/components/site/nav-links";
import { WA_DISPLAY } from "@/lib/whatsapp";
import { chrome, href, t, type Locale } from "@/lib/i18n";

const legalLinks = [
  { path: "/faq", label: { en: "FAQ", id: "Tanya Jawab" } },
  { path: "/terms", label: { en: "Terms of rental", id: "Ketentuan sewa" } },
  { path: "/privacy", label: { en: "Privacy policy", id: "Kebijakan privasi" } },
];

const companyLinks = [
  { path: "/about", label: chrome.nav.about },
  { path: "/fleet", label: chrome.nav.fleet },
  { path: "/contact", label: chrome.nav.contact },
];

/**
 * Footer.
 *
 * Carries the things that make a premium operator look real to a
 * stranger comparing four websites: a physical address, an actual phone
 * number, and the rental terms in plain reach. PRD 4, persona 1.
 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* --- identity --- */}
          <div className="max-w-sm">
            {/* The mark, not the lockup. The footer already sets the
                tagline as live text further down; the lockup's baked-in
                copy rendered under 6px tall here and said it twice. */}
            <Logo locale={locale} imageClassName="h-12 sm:h-14" />
            <p className="text-muted-foreground mt-5 text-[15px] leading-relaxed">
              {t(locale, {
                en: "Premium chauffeured travel across Bali. Published rates, real fleet photos, and availability you can check before you commit.",
                id: "Perjalanan premium dengan sopir di seluruh Bali. Tarif terbuka, foto armada asli, dan ketersediaan yang bisa dicek sebelum Anda memutuskan.",
              })}
            </p>

            <p className="eyebrow mt-8">Travel · Rental · Experience</p>
          </div>

          {/* --- services --- */}
          <FooterColumn title={t(locale, chrome.nav.services)}>
            {serviceItems.map((item) => (
              <FooterLink key={item.path} href={href(locale, item.path)}>
                {t(locale, item.label)}
              </FooterLink>
            ))}
          </FooterColumn>

          {/* --- company --- */}
          <FooterColumn title={t(locale, { en: "Company", id: "Perusahaan" })}>
            {companyLinks.map((item) => (
              <FooterLink key={item.path} href={href(locale, item.path)}>
                {t(locale, item.label)}
              </FooterLink>
            ))}
            {legalLinks.map((item) => (
              <FooterLink key={item.path} href={href(locale, item.path)}>
                {t(locale, item.label)}
              </FooterLink>
            ))}
          </FooterColumn>

          {/* --- contact --- */}
          <FooterColumn title={t(locale, { en: "Reach us", id: "Hubungi" })}>
            <ContactRow icon={<Phone className="size-4" aria-hidden />}>
              <span className="tnum">{WA_DISPLAY}</span>
            </ContactRow>
            <ContactRow icon={<Mail className="size-4" aria-hidden />}>
              hello@umove.id
            </ContactRow>
            <ContactRow icon={<MapPin className="size-4" aria-hidden />}>
              {t(locale, {
                en: "Kuta, Badung, Bali 80361",
                id: "Kuta, Badung, Bali 80361",
              })}
            </ContactRow>
            <ContactRow icon={<InstagramMark className="size-4" />}>
              <a
                href="https://instagram.com/umove.id"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground -my-2 inline-flex min-h-11 items-center py-2 transition-colors md:min-h-9"
              >
                @umove.id
              </a>
            </ContactRow>
          </FooterColumn>
        </div>

        <div className="rule mt-14" />

        <div className="text-muted-foreground mt-8 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} U-Move. {t(locale, { en: "All rights reserved.", id: "Seluruh hak cipta dilindungi." })}</p>
          <p className="text-fg-faint">
            {t(locale, {
              en: "Operating hours 07:00 to 22:00 WITA, daily",
              id: "Jam operasional 07.00 sampai 22.00 WITA, setiap hari",
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-foreground text-sm font-semibold">{title}</h3>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href: to, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={to}
        className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-sm transition-colors md:min-h-9"
      >
        {children}
      </Link>
    </li>
  );
}

function ContactRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="text-muted-foreground flex items-start gap-2.5 text-sm">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      <span>{children}</span>
    </li>
  );
}
