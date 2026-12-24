import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { serviceItems } from "@/components/site/nav-links";
import { generalEnquiry, WA_DISPLAY } from "@/lib/whatsapp";
import { chrome, href, t, type Locale } from "@/lib/i18n";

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
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* --- identity --- */}
          <div className="col-span-2 max-w-sm lg:col-span-1">
            {/* The mark, not the lockup. The footer already sets the
                tagline as live text further down; the lockup's baked-in
                copy rendered under 6px tall here and said it twice. */}
            <Logo locale={locale} imageClassName="h-12 sm:h-14" />
            <p className="text-muted-foreground mt-5 text-[15px] leading-relaxed">
              {t(locale, {
                en: "Car rental, private drivers and airport transfers across Bali, with published rates and availability you can check yourself.",
                id: "Sewa mobil, sopir pribadi, dan jemput bandara di seluruh Bali, dengan tarif terbuka dan ketersediaan yang bisa Anda cek sendiri.",
              })}
            </p>

            <p className="text-fg-faint mt-6 text-lg">Travel, rental, experience</p>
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
              <a href={generalEnquiry(locale)} target="_blank" rel="noopener noreferrer" className="tnum hover:text-foreground transition-colors">
                {WA_DISPLAY}
              </a>
            </ContactRow>
            <ContactRow icon={<Mail className="size-4" aria-hidden />}>
              <a href="mailto:hello@umove.id" className="hover:text-foreground transition-colors">
                hello@umove.id
              </a>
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
                className="hover:text-foreground transition-colors"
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
      <h3 className="text-foreground text-[15px] font-semibold">{title}</h3>
      <ul className="mt-4 space-y-0.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href: to, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={to}
        className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-[15px] transition-colors md:min-h-9"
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
    <li className="text-muted-foreground flex min-h-11 items-center gap-2.5 text-[15px] md:min-h-9">
      <span className="text-primary shrink-0">{icon}</span>
      <span>{children}</span>
    </li>
  );
}
