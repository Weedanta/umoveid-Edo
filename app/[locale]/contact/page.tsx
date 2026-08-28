import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, MessageCircleMore, Phone } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { RfqForm } from "@/components/services/rfq-form";
import { getDeliveryZones } from "@/lib/data/repo";
import { alternates, breadcrumbSchema, localBusinessSchema } from "@/lib/seo";
import { generalEnquiry, WA_DISPLAY } from "@/lib/whatsapp";
import { isLocale, href, t, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

const OFFICE_ADDRESS = "Jl. Raya Kuta No. 88, Kuta, Badung, Bali 80361";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Kuta%2C%20Badung%2C%20Bali%2080361";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    title: id ? "Kontak" : "Contact",
    description: id
      ? `Hubungi U-Move di Bali lewat WhatsApp ${WA_DISPLAY}, email, atau formulir penawaran. Dijawab manusia, 07.00 sampai 22.00 WITA setiap hari.`
      : `Reach U-Move in Bali on WhatsApp at ${WA_DISPLAY}, by email, or through the quote form. Answered by a person, 07:00 to 22:00 WITA daily.`,
    alternates: alternates("/contact"),
  };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;
  const zones = await getDeliveryZones();

  return (
    <>
      <JsonLd data={localBusinessSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "Contact", path: `/${locale}/contact` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "Contact", id: "Kontak" }) },
        ]}
        eyebrow={t(lang, { en: "Contact", id: "Kontak" })}
        title={t(lang, {
          en: "One number, answered by a person.",
          id: "Satu nomor, dijawab oleh manusia.",
        })}
        lede={t(lang, {
          en: "WhatsApp is the fastest route and usually answers inside the hour between 07:00 and 22:00 WITA. Anything involving a car already on the road is answered at any hour.",
          id: "WhatsApp adalah jalur tercepat dan biasanya dijawab dalam satu jam antara pukul 07.00 dan 22.00 WITA. Apa pun yang menyangkut mobil yang sedang di jalan dijawab kapan pun.",
        })}
      />

      <section className="pb-section">
        <div className="shell">
          <StaggerGroup
            className="grid gap-px overflow-hidden rounded-[18px] border bg-border sm:grid-cols-2 lg:grid-cols-3"
            selector=":scope > *"
          >
            <ChannelCard
              icon={<MessageCircleMore className="size-5" />}
              label={t(lang, { en: "WhatsApp", id: "WhatsApp" })}
              value={WA_DISPLAY}
              note={t(lang, {
                en: "Fastest route. Bookings, quotes and anything urgent.",
                id: "Jalur tercepat. Pemesanan, penawaran, dan hal mendesak.",
              })}
              href={generalEnquiry(lang)}
              external
            />
            <ChannelCard
              icon={<Phone className="size-5" />}
              label={t(lang, { en: "Phone", id: "Telepon" })}
              value={WA_DISPLAY}
              note={t(lang, {
                en: "The same number, if you would rather speak than type.",
                id: "Nomor yang sama, bila Anda lebih suka bicara daripada mengetik.",
              })}
              href="tel:+6282145452390"
            />
            <ChannelCard
              icon={<Mail className="size-5" />}
              label={t(lang, { en: "Email", id: "Email" })}
              value="hello@umove.id"
              note={t(lang, {
                en: "Corporate quotes, invoices and tender documents.",
                id: "Penawaran korporat, faktur, dan dokumen tender.",
              })}
              href="mailto:hello@umove.id"
            />
            <ChannelCard
              icon={<InstagramMark className="size-5" />}
              label="Instagram"
              value="@umove.id"
              note={t(lang, {
                en: "Fleet photography and guest highlights, updated weekly.",
                id: "Foto armada dan sorotan tamu, diperbarui tiap pekan.",
              })}
              href="https://instagram.com/umove.id"
              external
            />
            <ChannelCard
              icon={<MapPin className="size-5" />}
              label={t(lang, { en: "Office", id: "Kantor" })}
              value={OFFICE_ADDRESS}
              note={t(lang, {
                en: "Cars are delivered to you, so a visit is never required.",
                id: "Mobil diantar ke tempat Anda, jadi tidak perlu datang.",
              })}
              href={MAPS_URL}
              external
            />
            <ChannelCard
              icon={<Clock className="size-5" />}
              label={t(lang, { en: "Hours", id: "Jam operasional" })}
              value={t(lang, {
                en: "07:00 to 22:00 WITA, daily",
                id: "07.00 sampai 22.00 WITA, setiap hari",
              })}
              note={t(lang, {
                en: "Airport pick-ups run outside these hours by arrangement.",
                id: "Penjemputan bandara di luar jam ini bisa diatur.",
              })}
            />
          </StaggerGroup>
        </div>
      </section>

      <section className="border-t py-section" id="quote">
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow={t(lang, { en: "Send a brief", id: "Kirim ringkasan" })}
              title={t(lang, {
                en: "Or write it down here.",
                id: "Atau tuliskan di sini.",
              })}
              lede={t(lang, {
                en: "Better for anything with dates, headcounts or an invoicing entity attached. It reaches the same people as the WhatsApp number, and a written answer comes back inside one business day.",
                id: "Lebih cocok untuk apa pun yang menyangkut tanggal, jumlah orang, atau entitas penagihan. Formulir ini sampai ke orang yang sama dengan nomor WhatsApp, dan jawaban tertulis kembali dalam satu hari kerja.",
              })}
            />

            <Reveal delay={0.1} className="card mt-8 p-6">
              <h3 className="text-sm font-semibold">
                {t(lang, { en: "Where we deliver", id: "Area pengantaran" })}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {t(lang, {
                  en: "Anywhere in Bali. These are the zones the booking form prices against.",
                  id: "Ke seluruh Bali. Ini zona yang dipakai formulir pemesanan untuk menghitung biaya.",
                })}
              </p>
              <ul className="text-muted-foreground mt-4 flex flex-wrap gap-x-2 gap-y-1.5 text-sm">
                {zones.map((zone) => (
                  <li key={zone.id} className="bg-secondary rounded-lg px-2.5 py-1">
                    {locale === "id" ? zone.name_id : zone.name_en}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <RfqForm
            locale={lang}
            defaultType="other"
            showTypePicker
            prompt={t(lang, {
              en: "Dates, how many people, which car you had in mind, and anything with a deadline on it.",
              id: "Tanggal, jumlah orang, mobil yang Anda bayangkan, dan hal apa pun yang punya tenggat.",
            })}
          />
        </div>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- */

function ChannelCard({
  icon,
  label,
  value,
  note,
  href: to,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  href?: string;
  external?: boolean;
}) {
  const body = (
    <>
      <span className="bg-secondary text-primary grid size-11 place-items-center rounded-xl transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {icon}
      </span>
      <p className="text-muted-foreground mt-5 text-[11px] font-semibold tracking-[0.14em] uppercase">
        {label}
      </p>
      <p className="tnum mt-2 text-[17px] leading-snug font-bold">{value}</p>
      <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">{note}</p>
    </>
  );

  if (!to) {
    return <div className="bg-card group flex flex-col p-7">{body}</div>;
  }

  return (
    <a
      href={to}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="bg-card hover:bg-secondary group flex flex-col p-7 transition-colors duration-300"
    >
      {body}
    </a>
  );
}

/* Lucide dropped its brand glyphs, so the one social mark this page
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
