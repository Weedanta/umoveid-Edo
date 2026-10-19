"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { fmtDateTime } from "@/lib/dates";
import { t, type Locale } from "@/lib/i18n";

/**
 * How long the 60 minute hold has left.
 *
 * A bare timestamp answers the wrong question. The booking itself is
 * weeks out, so "held until 19 Oct 2026, 15:40" reads as part of the
 * itinerary rather than as a deadline, and someone who reopens the page
 * an hour later has no way to tell the hold has lapsed. The exact time
 * stays in the `<time>` element for anyone who wants it; the headline
 * is the number of minutes.
 *
 * Renders the plain timestamp on the server and swaps in the countdown
 * after mount, so both passes agree on the markup.
 */
export function HoldCountdown({
  expiresAt,
  locale,
}: {
  expiresAt: string;
  locale: Locale;
}) {
  const [msLeft, setMsLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setMsLeft(new Date(expiresAt).getTime() - Date.now());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  const expired = msLeft !== null && msLeft <= 0;
  const minutes =
    msLeft === null ? null : Math.max(0, Math.ceil(msLeft / 60_000));

  return (
    <p
      className={
        expired
          ? "text-muted-foreground flex flex-wrap items-start gap-x-1.5 gap-y-1 border-t px-5 py-4 text-sm"
          : "text-warn bg-warn/10 flex flex-wrap items-start gap-x-1.5 gap-y-1 border-t px-5 py-4 text-sm"
      }
    >
      <Timer className="mt-0.5 size-4 shrink-0" aria-hidden />

      <span>
        {expired ? (
          t(locale, {
            en: "The 60 minute hold has lapsed. Send the message and we will check the vehicle is still free.",
            id: "Penahanan 60 menit sudah lewat. Kirim pesannya dan kami cek apakah kendaraannya masih kosong.",
          })
        ) : (
          <>
            {minutes === null
              ? t(locale, {
                  en: "This vehicle is held for you until",
                  id: "Kendaraan ini kami tahan untuk Anda sampai",
                })
              : t(locale, {
                  en: `This vehicle is held for you for another ${minutes} minutes, until`,
                  id: `Kendaraan ini kami tahan ${minutes} menit lagi, sampai`,
                })}{" "}
            <time dateTime={expiresAt} className="font-semibold">
              {fmtDateTime(expiresAt, locale)}
            </time>
          </>
        )}
      </span>
    </p>
  );
}
