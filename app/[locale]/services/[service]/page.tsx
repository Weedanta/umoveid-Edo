import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { FaqSection } from "@/components/home/faq-section";
import { ServiceFacts } from "@/components/services/service-facts";
import { ServicePoints } from "@/components/services/service-points";
import { InclusionLists, RequirementList } from "@/components/services/service-lists";
import { ProcessSteps } from "@/components/services/process-steps";
import { ZoneFareTable } from "@/components/services/zone-fare-table";
import { DriverRoster } from "@/components/services/driver-roster";
import { RateTable, type RateRow } from "@/components/services/rate-table";
import { TourPackageList } from "@/components/services/tour-package-list";
import { ServiceCta } from "@/components/services/service-cta";
import { RfqForm } from "@/components/services/rfq-form";
import {
  getCategories,
  getDeliveryZones,
  getDrivers,
  getPricingRules,
  getVehicles,
} from "@/lib/data/repo";
import { getService, RFQ_SERVICES } from "@/lib/content/services";
import { faqItems } from "@/lib/content/faq";
import { alternates, breadcrumbSchema, faqSchema } from "@/lib/seo";
import {
  chrome,
  href,
  isLocale,
  locales,
  SERVICE_SLUGS,
  t,
  type Locale,
} from "@/lib/i18n";
import type { DurationUnit, PricingRule, Vehicle, VehicleCategory } from "@/lib/types";

/** Copy is static, rates come from the admin panel. PRD 11.3. */
export const revalidate = 3600;

/** All six services in both languages, pre-rendered. */
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    SERVICE_SLUGS.map((service) => ({ locale, service })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services/[service]">): Promise<Metadata> {
  const { locale, service } = await params;
  const content = getService(service);
  if (!content || !isLocale(locale)) return {};

  return {
    title: t(locale, content.meta.title),
    description: t(locale, content.meta.description),
    alternates: alternates(`/services/${service}`),
    openGraph: {
      title: t(locale, content.meta.title),
      description: t(locale, content.meta.description),
    },
  };
}

export default async function ServicePage({
  params,
}: PageProps<"/[locale]/services/[service]">) {
  const { locale, service } = await params;
  if (!isLocale(locale)) notFound();

  const content = getService(service);
  if (!content) notFound();

  const lang = locale as Locale;
  const serviceName = t(lang, chrome.services[content.slug]);
  const rfqType = RFQ_SERVICES[content.slug];

  /* Ordered by the content file rather than by the source array, so a
     service page opens with the question its own visitors ask first. */
  const faqs = content.faqIds
    .map((id) => faqItems.find((item) => item.id === id))
    .filter((item): item is (typeof faqItems)[number] => Boolean(item));

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: serviceName, path: `/${locale}/services/${service}` },
        ])}
      />
      <JsonLd data={faqSchema(faqs, lang)} />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, chrome.nav.services) },
          { label: serviceName },
        ]}
        eyebrow={t(lang, content.eyebrow)}
        title={t(lang, content.title)}
        lede={t(lang, content.lede)}
      />

      <section className="pb-14 lg:pb-20">
        <div className="shell">
          <Reveal from="none">
            <ServiceFacts locale={lang} facts={content.facts} />
          </Reveal>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-headline">
              {t(lang, { en: "How this works", id: "Cara kerjanya" })}
            </h2>
            <div className="text-muted-foreground mt-6 space-y-5 text-[17px] leading-relaxed">
              {content.intro.map((paragraph) => (
                <p key={paragraph.en}>{t(lang, paragraph)}</p>
              ))}
            </div>
          </Reveal>

          <ServicePoints locale={lang} points={content.points} />
        </div>
      </section>

      <ServiceDetail locale={lang} slug={content.slug} />

      <section className="border-t py-section">
        <div className="shell">
          <SectionHeading
            eyebrow={t(lang, { en: "The rate", id: "Tarifnya" })}
            title={t(lang, {
              en: "What the number covers.",
              id: "Apa yang ditanggung angkanya.",
            })}
            lede={t(lang, {
              en: "Both columns are published here rather than read out at handover, because a rate is only transparent if the exclusions are as easy to find as the price.",
              id: "Kedua kolom dipublikasikan di sini, bukan dibacakan saat serah terima, karena tarif baru transparan bila pengecualiannya semudah harganya untuk ditemukan.",
            })}
          />
          <div className="mt-10">
            <InclusionLists
              locale={lang}
              included={content.included}
              excluded={content.excluded}
            />
          </div>

          {content.requirements && (
            <div className="mt-5">
              <RequirementList locale={lang} requirements={content.requirements} />
            </div>
          )}
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell">
          <SectionHeading
            eyebrow={t(lang, { en: "Step by step", id: "Langkah demi langkah" })}
            title={t(lang, {
              en: "Four steps, start to keys.",
              id: "Empat langkah, dari awal sampai kunci.",
            })}
          />
          <ProcessSteps locale={lang} steps={content.steps} />
        </div>
      </section>

      <div className="border-t">
        <FaqSection
          locale={lang}
          items={faqs}
          showAllLink
          title={t(lang, {
            en: "About this service.",
            id: "Tentang layanan ini.",
          })}
          lede={t(lang, {
            en: "The questions that come up most on this particular service, answered in full.",
            id: "Pertanyaan yang paling sering muncul pada layanan ini, dijawab selengkapnya.",
          })}
        />
      </div>

      {rfqType ? (
        <section id="quote" className="border-t py-section scroll-mt-24">
          <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow={t(lang, { en: "Request a quote", id: "Minta penawaran" })}
                title={t(lang, {
                  en: "Tell us the shape of it.",
                  id: "Ceritakan bentuk kebutuhannya.",
                })}
                lede={t(lang, {
                  en: "There is no checkout on this service, and there should not be. Send the outline and a written quote comes back inside one business day.",
                  id: "Tidak ada tombol checkout untuk layanan ini, dan memang tidak seharusnya ada. Kirim garis besarnya dan penawaran tertulis kembali dalam satu hari kerja.",
                })}
              />
            </div>

            <RfqForm
              locale={lang}
              defaultType={rfqType}
              prompt={
                rfqType === "corporate"
                  ? t(lang, {
                      en: "Event dates, headcount, arrival waves, venues and the invoicing entity.",
                      id: "Tanggal acara, jumlah orang, gelombang kedatangan, lokasi, dan entitas penagihan.",
                    })
                  : t(lang, {
                      en: "Contract length, the model you want, with or without a driver, and the start date.",
                      id: "Lama kontrak, model yang diinginkan, dengan atau tanpa sopir, dan tanggal mulai.",
                    })
              }
            />
          </div>
        </section>
      ) : (
        content.cta && <ServiceCta locale={lang} cta={content.cta} />
      )}
    </>
  );
}

/* ---------------------------------------------------------------- */

/**
 * The block that is unique to each service. PRD 8.5 asks for a
 * different centre of gravity on every page: a fare table on one, a
 * roster of people on another, a rate card on a third.
 */
async function ServiceDetail({
  locale,
  slug,
}: {
  locale: Locale;
  slug: (typeof SERVICE_SLUGS)[number];
}) {
  if (slug === "airport-transfer") {
    const zones = await getDeliveryZones();
    return (
      <Section
        eyebrow={t(locale, { en: "Zone fares", id: "Tarif zona" })}
        title={t(locale, {
          en: "Every area, every number.",
          id: "Setiap area, setiap angka.",
        })}
        lede={t(locale, {
          en: "Read from the same zone table the booking engine prices against, so nothing here can drift away from what you are actually charged.",
          id: "Dibaca dari tabel zona yang sama dengan yang dipakai mesin pemesanan, jadi tidak ada angka di sini yang bisa melenceng dari yang Anda bayar.",
        })}
      >
        <ZoneFareTable locale={locale} zones={zones} />
      </Section>
    );
  }

  if (slug === "private-driver") {
    const drivers = await getDrivers();
    return (
      <Section
        eyebrow={t(locale, { en: "The roster", id: "Daftar sopir" })}
        title={t(locale, {
          en: "Four drivers, named.",
          id: "Empat sopir, dengan nama.",
        })}
        lede={t(locale, {
          en: "You are told who is collecting you the day before, with his name and his photograph. Requests for a particular driver are honoured whenever he is free.",
          id: "Anda diberi tahu siapa yang menjemput sehari sebelumnya, lengkap dengan nama dan fotonya. Permintaan sopir tertentu kami penuhi selama dia kosong.",
        })}
      >
        <DriverRoster locale={locale} drivers={drivers} />
      </Section>
    );
  }

  if (slug === "car-rental" || slug === "long-term-rental") {
    const monthly = slug === "long-term-rental";
    const [vehicles, categories, rules] = await Promise.all([
      getVehicles(),
      getCategories(),
      getPricingRules(),
    ]);
    const rows = rateRows(
      vehicles,
      categories,
      rules,
      monthly ? "monthly" : "daily",
      locale,
    );

    return (
      <Section
        eyebrow={t(locale, { en: "Rate card", id: "Daftar tarif" })}
        title={
          monthly
            ? t(locale, {
                en: "Monthly rates, all five models.",
                id: "Tarif bulanan, kelima model.",
              })
            : t(locale, {
                en: "Daily rates, all five models.",
                id: "Tarif harian, kelima model.",
              })
        }
        lede={
          monthly
            ? t(locale, {
                en: "A month is thirty consecutive days from delivery. Contracts of three months and longer are negotiated down from these figures, not up from them.",
                id: "Satu bulan adalah tiga puluh hari berturut-turut sejak pengantaran. Kontrak tiga bulan ke atas dinegosiasi turun dari angka ini, bukan naik.",
              })
            : t(locale, {
                en: "The lowest published rate for each model. Weekly and monthly contracts are cheaper per day and are printed on the vehicle page.",
                id: "Tarif terendah yang dipublikasikan untuk tiap model. Kontrak mingguan dan bulanan lebih murah per hari dan tercetak di halaman kendaraan.",
              })
        }
      >
        <RateTable
          locale={locale}
          rows={rows}
          unit={monthly ? "monthly" : "daily"}
          footnote={
            monthly
              ? t(locale, {
                  en: "Monthly figures include servicing, insurance and road tax, and exclude fuel. The deposit column is the damage deposit on self-drive contracts; the contract deposit of one month is separate and refundable.",
                  id: "Angka bulanan sudah termasuk servis, asuransi, dan pajak kendaraan, serta belum termasuk BBM. Kolom deposit adalah jaminan kerusakan pada kontrak lepas kunci; deposit kontrak satu bulan terpisah dan dapat dikembalikan.",
                })
              : undefined
          }
        />
      </Section>
    );
  }

  if (slug === "tour-package") {
    const content = getService(slug);
    if (!content?.packages) return null;
    return (
      <Section
        eyebrow={t(locale, { en: "The routes", id: "Rutenya" })}
        title={t(locale, {
          en: "Four days worth planning around.",
          id: "Empat hari yang layak direncanakan.",
        })}
        lede={t(locale, {
          en: "Each price is for the whole vehicle. Two people or seven, the figure at the bottom of the card does not change.",
          id: "Setiap harga berlaku untuk satu kendaraan penuh. Dua orang atau tujuh orang, angka di bawah kartu tidak berubah.",
        })}
      >
        <TourPackageList locale={locale} packages={content.packages} />
      </Section>
    );
  }

  if (slug === "corporate-travel") {
    const [vehicles, categories, rules] = await Promise.all([
      getVehicles(),
      getCategories(),
      getPricingRules(),
    ]);
    return (
      <Section
        eyebrow={t(locale, { en: "The fleet behind it", id: "Armada di baliknya" })}
        title={t(locale, {
          en: "Ten vehicles, eighty-four seats.",
          id: "Sepuluh kendaraan, delapan puluh empat kursi.",
        })}
        lede={t(locale, {
          en: "Corporate movements are quoted from this same published card, with volume and duration discounts applied on top rather than a separate secret rate sheet.",
          id: "Pergerakan korporat dihitung dari daftar terbuka yang sama, dengan diskon volume dan durasi ditambahkan di atasnya, bukan dari daftar tarif rahasia terpisah.",
        })}
      >
        <RateTable
          locale={locale}
          rows={rateRows(vehicles, categories, rules, "daily", locale)}
          unit="daily"
          footnote={t(locale, {
            en: "Daily figures before volume discount and before PPN 11%. Movements above four vehicles carry a standby car at no charge.",
            id: "Angka harian sebelum diskon volume dan sebelum PPN 11%. Pergerakan di atas empat kendaraan mendapat satu mobil cadangan tanpa biaya.",
          })}
        />
      </Section>
    );
  }

  return null;
}

/** Section shell used by every service-specific block. */
function Section({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t py-section">
      <div className="shell">
        <SectionHeading eyebrow={eyebrow} title={title} lede={lede} />
        <Reveal className="mt-10">{children}</Reveal>
      </div>
    </section>
  );
}

function rateRows(
  vehicles: Vehicle[],
  categories: VehicleCategory[],
  rules: PricingRule[],
  unit: DurationUnit,
  locale: Locale,
): RateRow[] {
  return vehicles.map((vehicle) => {
    const price = (service: "self_drive" | "with_driver") =>
      rules.find(
        (rule) =>
          rule.vehicle_id === vehicle.id &&
          rule.service_type === service &&
          rule.duration_unit === unit,
      )?.price ?? null;

    const category = categories.find((item) => item.id === vehicle.category_id);

    return {
      slug: href(locale, `/fleet/${vehicle.slug}`),
      name: `${vehicle.brand} ${vehicle.model}`,
      meta: `${vehicle.seats} ${t(locale, chrome.common.seats)} · ${
        locale === "id" ? (category?.name_id ?? "") : (category?.name_en ?? "")
      }`,
      selfDrive: price("self_drive"),
      withDriver: price("with_driver"),
      deposit: vehicle.security_deposit,
    };
  });
}
