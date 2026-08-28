import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, FileText, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { DriverRoster } from "@/components/services/driver-roster";
import { getDrivers, getFleetCards } from "@/lib/data/repo";
import { alternates, breadcrumbSchema, localBusinessSchema } from "@/lib/seo";
import { href, isLocale, t, type Copy, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    title: id ? "Tentang U-Move" : "About U-Move",
    description: id
      ? "Operator transportasi premium di Bali: sepuluh unit, empat sopir, tarif terbuka, dan ketersediaan yang dilacak per plat nomor."
      : "A premium transport operator in Bali: ten vehicles, four drivers, published rates, and availability tracked per number plate.",
    alternates: alternates("/about"),
  };
}

/* The six claims U-Move already makes in its own Instagram material,
   restated with the thing that makes each one true. PRD 1.3 keeps the
   wording; this page supplies the evidence. */
const PROMISES: Array<{ claim: Copy; proof: Copy }> = [
  {
    claim: { en: "Clean and well maintained", id: "Bersih dan terawat" },
    proof: {
      en: "Every unit has a service date, a tax date and an insurance date tracked in the same system that takes your booking. A car whose service falls inside your dates is taken off sale rather than sent out and hoped for.",
      id: "Setiap unit punya tanggal servis, tanggal pajak, dan tanggal asuransi yang dilacak di sistem yang sama dengan yang menerima pemesanan Anda. Mobil yang jadwal servisnya jatuh di tanggal Anda ditarik dari penjualan, bukan tetap dikirim sambil berharap.",
    },
  },
  {
    claim: { en: "Transparent pricing", id: "Harga transparan" },
    proof: {
      en: "The rate card is printed on the fleet page, the service pages and every vehicle page. Only two things can change your total: the delivery zone you pick and the add-ons you tick yourself.",
      id: "Daftar tarif tercetak di halaman armada, halaman layanan, dan setiap halaman kendaraan. Hanya dua hal yang bisa mengubah total Anda: zona antar yang Anda pilih dan add-on yang Anda centang sendiri.",
    },
  },
  {
    claim: { en: "Fast response", id: "Respons cepat" },
    proof: {
      en: "Every booking arrives on WhatsApp already carrying the code, the unit, the dates and the total, so the reply is a confirmation rather than an interview. Quotes on corporate and long-term come back inside one business day.",
      id: "Setiap pemesanan tiba di WhatsApp lengkap dengan kode, unit, tanggal, dan total, sehingga balasannya berupa konfirmasi, bukan wawancara. Penawaran korporat dan jangka panjang kembali dalam satu hari kerja.",
    },
  },
  {
    claim: { en: "Friendly support", id: "Dukungan ramah" },
    proof: {
      en: "One number, answered by a person, from 07:00 to 22:00 WITA every day. Outside those hours anything involving a car already on the road is still answered.",
      id: "Satu nomor, dijawab oleh manusia, dari pukul 07.00 sampai 22.00 WITA setiap hari. Di luar jam itu, apa pun yang menyangkut mobil yang sedang di jalan tetap dijawab.",
    },
  },
  {
    claim: { en: "Flexible booking", id: "Pemesanan fleksibel" },
    proof: {
      en: "Free cancellation up to 48 hours before pick-up, and free date changes whenever the same unit is open on your new dates. You can check that yourself on the vehicle page before you message anyone.",
      id: "Pembatalan gratis sampai 48 jam sebelum pengambilan, dan perubahan tanggal gratis selama unit yang sama kosong di tanggal baru Anda. Anda bisa mengeceknya sendiri di halaman kendaraan sebelum menghubungi siapa pun.",
    },
  },
  {
    claim: { en: "Comfortable experience", id: "Pengalaman nyaman" },
    proof: {
      en: "Captain seats in the Denza D9 and the Alphard, cold water and charging cables in every car, and a driver day capped at twelve hours so nobody is driving you at hour fifteen.",
      id: "Captain seat di Denza D9 dan Alphard, air dingin dan kabel pengisi daya di tiap mobil, serta hari kerja sopir dibatasi dua belas jam agar tidak ada yang menyetir Anda di jam kelima belas.",
    },
  },
];

const CREDENTIALS: Array<{
  icon: React.ComponentType<{ className?: string }>;
  label: Copy;
  body: Copy;
}> = [
  {
    icon: BadgeCheck,
    label: { en: "Business registration", id: "Legalitas usaha" },
    body: {
      en: "Registered with an NIB under KBLI 77100, vehicle rental without an operator, and 49422, road passenger transport. Certificate copies go into a tender pack on request.",
      id: "Terdaftar dengan NIB pada KBLI 77100, persewaan kendaraan tanpa operator, dan 49422, angkutan penumpang jalan. Salinan sertifikat kami sertakan ke berkas tender bila diminta.",
    },
  },
  {
    icon: FileText,
    label: { en: "Tax and invoicing", id: "Pajak dan penagihan" },
    body: {
      en: "NPWP held, with a faktur pajak issued on corporate bookings. Quotes show the figure before and after PPN 11% so a finance team is never reconciling two different numbers.",
      id: "NPWP dimiliki, dengan faktur pajak diterbitkan untuk pemesanan korporat. Penawaran menampilkan angka sebelum dan sesudah PPN 11% agar tim keuangan tidak merekonsiliasi dua angka berbeda.",
    },
  },
  {
    icon: ShieldCheck,
    label: { en: "Insurance", id: "Asuransi" },
    body: {
      en: "Comprehensive cover written for hire and reward, with passenger liability, on every unit. A standard private policy excludes commercial rental, and ours is not one.",
      id: "Asuransi all risk untuk penggunaan komersial, termasuk tanggung jawab penumpang, pada setiap unit. Polis pribadi standar mengecualikan penyewaan komersial, dan polis kami bukan itu.",
    },
  },
  {
    icon: Lock,
    label: { en: "Personal data", id: "Data pribadi" },
    body: {
      en: "Passport and licence scans are held in private storage with a retention limit, never in a phone gallery, in line with UU 27/2022. Deletion requests are honoured within thirty days.",
      id: "Pindaian paspor dan SIM disimpan di penyimpanan privat dengan batas retensi, bukan di galeri ponsel, sesuai UU 27/2022. Permintaan penghapusan dipenuhi dalam tiga puluh hari.",
    },
  },
];

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;
  const [cards, drivers] = await Promise.all([getFleetCards(), getDrivers()]);

  const units = cards.reduce((sum, card) => sum + card.unitCount, 0);
  const seats = cards.reduce(
    (sum, card) => sum + card.vehicle.seats * card.unitCount,
    0,
  );

  const stats: Array<{ value: string; label: Copy }> = [
    { value: String(cards.length), label: { en: "Models in the fleet", id: "Model dalam armada" } },
    { value: String(units), label: { en: "Vehicles on the road", id: "Kendaraan beroperasi" } },
    { value: String(seats), label: { en: "Seats we can move at once", id: "Kursi sekali jalan" } },
    { value: String(drivers.length), label: { en: "Drivers on the roster", id: "Sopir dalam daftar" } },
  ];

  return (
    <>
      <JsonLd data={localBusinessSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "About", path: `/${locale}/about` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "About", id: "Tentang" }) },
        ]}
        eyebrow="Travel · Rental · Experience"
        title={t(lang, {
          en: "A small fleet, run properly, in one island.",
          id: "Armada kecil, dikelola dengan benar, di satu pulau.",
        })}
        lede={t(lang, {
          en: "U-Move is a Bali transport operator, not a booking site with somebody else's cars behind it. Every vehicle on this website is ours, photographed as it is, and held by number plate the moment you book it.",
          id: "U-Move adalah operator transportasi di Bali, bukan situs pemesanan yang di baliknya mobil orang lain. Setiap kendaraan di situs ini milik kami, difoto apa adanya, dan ditahan per plat nomor begitu Anda memesan.",
        })}
      />

      <section className="pb-14 lg:pb-20">
        <div className="shell">
          <StaggerGroup
            className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border bg-border lg:grid-cols-4"
            selector=":scope > div"
          >
            {stats.map((stat) => (
              <div key={stat.label.en} className="bg-card px-5 py-7">
                <dl>
                  <dd className="font-display tnum text-primary text-4xl font-bold">
                    {stat.value}
                  </dd>
                  <dt className="text-muted-foreground mt-2 text-sm leading-snug">
                    {t(lang, stat.label)}
                  </dt>
                </dl>
              </div>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              eyebrow={t(lang, { en: "Why we exist", id: "Kenapa kami ada" })}
              title={t(lang, {
                en: "Bali rental had one problem worth fixing.",
                id: "Sewa mobil Bali punya satu masalah yang layak dibereskan.",
              })}
            />
            <div className="text-muted-foreground mt-7 space-y-5 text-[17px] leading-relaxed">
              <p>
                {t(lang, {
                  en: "Ask five operators here for a price and you get five variations of please DM. The number arrives eventually, usually after you have given up your name, your dates and your patience, and it is rarely the number you end up paying.",
                  id: "Tanyakan harga ke lima operator di sini dan Anda akan mendapat lima variasi dari silakan DM. Angkanya datang pada akhirnya, biasanya setelah Anda menyerahkan nama, tanggal, dan kesabaran Anda, dan jarang itu angka yang akhirnya Anda bayar.",
                })}
              </p>
              <p>
                {t(lang, {
                  en: "We took the opposite position. Rates are printed, availability is live down to the individual number plate, and the booking form does not ask for a passport before it will show you a total. If a car is not free on your dates, the site says so instead of taking the enquiry and sorting it out later.",
                  id: "Kami mengambil posisi sebaliknya. Tarif dicetak, ketersediaan hidup sampai ke tiap plat nomor, dan formulir pemesanan tidak meminta paspor sebelum menampilkan total. Bila satu mobil tidak kosong di tanggal Anda, situs ini mengatakannya, bukan menerima pertanyaan lalu mengurusnya belakangan.",
                })}
              </p>
              <p>
                {t(lang, {
                  en: "The fleet is deliberately small. Five models covering two people to fourteen, chosen so that each one is the right answer to a specific trip rather than a lot of nearly identical cars competing for the same booking.",
                  id: "Armadanya sengaja kecil. Lima model yang mencakup dua sampai empat belas orang, dipilih agar tiap model menjadi jawaban tepat untuk perjalanan tertentu, bukan sekumpulan mobil nyaris serupa yang memperebutkan pemesanan yang sama.",
                })}
              </p>
            </div>
          </div>

          <Reveal from="left">
            <figure className="relative aspect-4/3 overflow-hidden rounded-[18px] border">
              <Image
                src={cards[0].image}
                alt={t(lang, {
                  en: "A U-Move vehicle photographed for the fleet catalogue",
                  id: "Kendaraan U-Move yang difoto untuk katalog armada",
                })}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell">
          <SectionHeading
            eyebrow={t(lang, { en: "What we hold to", id: "Yang kami pegang" })}
            title={t(lang, {
              en: "Six claims, and what makes each one true.",
              id: "Enam janji, dan apa yang membuatnya benar.",
            })}
            lede={t(lang, {
              en: "These are the promises already printed on our own material. Any operator can write them down, so here is the mechanism behind each one.",
              id: "Ini janji yang sudah tercetak di materi kami sendiri. Operator mana pun bisa menuliskannya, jadi di sini kami sertakan mekanisme di balik masing-masing.",
            })}
          />

          <StaggerGroup
            className="mt-12 grid gap-px overflow-hidden rounded-[18px] border bg-border sm:grid-cols-2 lg:grid-cols-3"
            selector=":scope > article"
          >
            {PROMISES.map((promise, index) => (
              <article key={promise.claim.en} className="bg-card p-7">
                <p className="eyebrow tnum">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-lg font-bold">{t(lang, promise.claim)}</h3>
                <p className="text-muted-foreground mt-2.5 text-[15px] leading-relaxed">
                  {t(lang, promise.proof)}
                </p>
              </article>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell">
          <SectionHeading
            eyebrow={t(lang, { en: "The people", id: "Orang-orangnya" })}
            title={t(lang, {
              en: "The drivers are the product.",
              id: "Sopir adalah produknya.",
            })}
            lede={t(lang, {
              en: "Most of the fleet travels chauffeured, which means most of what a guest actually experiences is a person rather than a car. So we name them.",
              id: "Sebagian besar armada berjalan dengan sopir, artinya sebagian besar dari yang tamu rasakan adalah manusia, bukan mobil. Karena itu kami menyebut nama mereka.",
            })}
          />
          <Reveal className="mt-10">
            <DriverRoster locale={lang} drivers={drivers} />
          </Reveal>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell">
          <SectionHeading
            eyebrow={t(lang, { en: "Compliance", id: "Kepatuhan" })}
            title={t(lang, {
              en: "Licensed, insured and taxed for this work.",
              id: "Berizin, terasuransi, dan tercatat pajak untuk pekerjaan ini.",
            })}
            lede={t(lang, {
              en: "Paid passenger transport in Indonesia carries obligations that a private car with a rental sticker does not meet. Here is where we stand on each of them.",
              id: "Angkutan penumpang berbayar di Indonesia punya kewajiban yang tidak dipenuhi mobil pribadi berstiker rental. Berikut posisi kami pada masing-masing.",
            })}
          />

          <StaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2" selector=":scope > article">
            {CREDENTIALS.map((item) => (
              <article key={item.label.en} className="card p-7">
                <span className="bg-secondary text-primary grid size-11 place-items-center rounded-xl">
                  <item.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{t(lang, item.label)}</h3>
                <p className="text-muted-foreground mt-2.5 text-[15px] leading-relaxed">
                  {t(lang, item.body)}
                </p>
              </article>
            ))}
          </StaggerGroup>

          <Reveal className="text-muted-foreground mt-8 text-sm leading-relaxed">
            <p>
              {t(lang, {
                en: "Registration and policy numbers are supplied in full on request, and are included as a matter of course in any corporate tender pack. Ask on the contact page and they come back the same day.",
                id: "Nomor registrasi dan polis kami berikan lengkap bila diminta, dan otomatis disertakan dalam berkas tender korporat mana pun. Tanyakan lewat halaman kontak dan kami kirim hari itu juga.",
              })}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t py-section">
        <div className="shell">
          <Reveal className="relative overflow-hidden rounded-[18px] border p-8 lg:p-14">
            <div className="relative max-w-2xl">
              <h2 className="font-display text-headline">
                {t(lang, {
                  en: "See the cars before you decide.",
                  id: "Lihat mobilnya sebelum memutuskan.",
                })}
              </h2>
              <p className="text-muted-foreground mt-4 text-[17px] leading-relaxed">
                {t(lang, {
                  en: "Real photographs, published rates and a live availability calendar on every model. No form stands between you and the price.",
                  id: "Foto asli, tarif terbuka, dan kalender ketersediaan langsung di tiap model. Tidak ada formulir yang menghalangi Anda dari harga.",
                })}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 gap-2 px-6">
                  <Link href={href(lang, "/fleet")}>
                    {t(lang, { en: "See the fleet", id: "Lihat armada" })}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6">
                  <Link href={href(lang, "/contact")}>
                    {t(lang, { en: "Talk to us", id: "Hubungi kami" })}
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
