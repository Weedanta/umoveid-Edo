import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/booking/status-badge";
import { ConfirmMessage } from "@/components/booking/confirm-message";
import { HoldCountdown } from "@/components/booking/hold-countdown";
import { getBookingDetail } from "@/lib/data/repo";
import { fmtDateTime, rentalDays } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { bookingMessage, bookingMessageText } from "@/lib/whatsapp";
import { href, isLocale, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Never indexed: this page carries a named customer's itinerary. */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[code]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "id" ? "Status pemesanan" : "Booking status",
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function BookingStatusPage({
  params,
}: PageProps<"/[locale]/booking/[code]">) {
  const { locale, code } = await params;
  if (!isLocale(locale)) notFound();

  const detail = await getBookingDetail(code);
  if (!detail || !detail.vehicle) notFound();

  const lang = locale as Locale;
  const { booking, vehicle, customer, pickupZone, returnZone, image, addons } =
    detail;
  const days = rentalDays(booking.start_at, booking.end_at);

  const waSummary = {
    code: booking.booking_code,
    vehicleName: `${vehicle.brand} ${vehicle.model}`,
    serviceLabel: SERVICE_LABELS[booking.service_type][lang],
    startAt: booking.start_at,
    endAt: booking.end_at,
    pickupLabel:
      (lang === "id" ? pickupZone?.name_id : pickupZone?.name_en) ?? "-",
    returnLabel:
      (lang === "id" ? returnZone?.name_id : returnZone?.name_en) ?? "-",
    days,
    total: booking.total,
    customerName: customer?.full_name ?? "-",
    country: customer?.country,
    note: booking.customer_note,
  };

  /* The same message twice: once encoded for the button, once as text
     the reader can actually see and copy. */
  const waLink = bookingMessage(waSummary, lang);
  const waText = bookingMessageText(waSummary, lang);

  return (
    <section className="pt-28 pb-section lg:pt-36 lg:pb-section-lg">
      <div className="shell max-w-3xl">
        <div className="text-center">
          <span className="bg-primary/15 text-primary mx-auto grid size-14 place-items-center rounded-full">
            <CheckCircle2 className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-headline mt-6">
            {t(lang, {
              en: "We have your booking.",
              id: "Pemesanan Anda kami terima.",
            })}
          </h1>
          <p className="text-muted-foreground mx-auto mt-4 max-w-lg leading-relaxed">
            {t(lang, {
              en: "Nothing has been charged. Send the message below and we will confirm the vehicle, usually within ten minutes during operating hours.",
              id: "Belum ada penagihan. Kirim pesan di bawah dan kami akan mengonfirmasi kendaraannya, biasanya dalam sepuluh menit selama jam operasional.",
            })}
          </p>
        </div>

        <div className="card mt-10 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
            <div>
              <p className="text-muted-foreground text-[13px] font-medium">
                {t(lang, { en: "Booking code", id: "Kode pemesanan" })}
              </p>
              <p className="tnum mt-1 text-xl font-bold">{booking.booking_code}</p>
            </div>
            <StatusBadge status={booking.status} locale={lang} />
          </div>

          <div className="flex items-center gap-4 border-b p-5">
            {image && (
              <div className="bg-secondary relative size-20 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">
                {vehicle.brand} {vehicle.model}
              </h2>
              <p className="text-muted-foreground text-sm">
                {SERVICE_LABELS[booking.service_type][lang]} · {days}{" "}
                {t(lang, { en: days === 1 ? "day" : "days", id: "hari" })}
              </p>
            </div>
          </div>

          <dl className="divide-border divide-y">
            <Row label={t(lang, { en: "Pick-up", id: "Pengambilan" })}>
              <time dateTime={booking.start_at}>
                {fmtDateTime(booking.start_at, lang)}
              </time>
              {pickupZone && (
                <span className="text-muted-foreground block text-sm">
                  {lang === "id" ? pickupZone.name_id : pickupZone.name_en}
                  {booking.pickup_address ? `, ${booking.pickup_address}` : ""}
                </span>
              )}
            </Row>

            <Row label={t(lang, { en: "Return", id: "Pengembalian" })}>
              <time dateTime={booking.end_at}>
                {fmtDateTime(booking.end_at, lang)}
              </time>
              {returnZone && (
                <span className="text-muted-foreground block text-sm">
                  {lang === "id" ? returnZone.name_id : returnZone.name_en}
                  {booking.return_address ? `, ${booking.return_address}` : ""}
                </span>
              )}
            </Row>

            {addons.length > 0 && (
              <Row label={t(lang, { en: "Add-ons", id: "Tambahan" })}>
                {addons
                  .map(
                    (a) =>
                      `${lang === "id" ? a.addon.name_id : a.addon.name_en} x${a.qty}`,
                  )
                  .join(", ")}
              </Row>
            )}

            <Row label={t(lang, { en: "Total", id: "Total" })}>
              <span className="tnum text-primary text-lg font-bold">
                {idr(booking.total)}
              </span>
            </Row>
          </dl>

          {booking.status === "pending" && booking.hold_expires_at && (
            <HoldCountdown expiresAt={booking.hold_expires_at} locale={lang} />
          )}
        </div>

        {/* "Send the message below" now has a message below it. */}
        <div>
          <ConfirmMessage text={waText} locale={lang} />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 flex-1 gap-2 text-[15px]">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden />
              {t(lang, { en: "Continue on WhatsApp", id: "Lanjut di WhatsApp" })}
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 text-[15px]">
            <Link href={href(lang, "/fleet")}>
              {t(lang, { en: "Back to fleet", id: "Kembali ke armada" })}
            </Link>
          </Button>
        </div>

        <p className="text-muted-foreground mt-6 text-center text-sm">
          {t(lang, {
            en: "Save this page. It stays reachable with your booking code.",
            id: "Simpan halaman ini. Tetap bisa dibuka dengan kode pemesanan Anda.",
          })}
        </p>
      </div>
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 p-5 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
