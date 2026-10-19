"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";

/**
 * The message the WhatsApp button is about to send, shown as text.
 *
 * The status page has always told the reader to "send the message
 * below", but the message only existed URL-encoded inside the button's
 * href, so there was nothing below to read. Someone who wants to check
 * what they are about to send — or who would rather paste it into
 * WhatsApp Web by hand — now can.
 */
export function ConfirmMessage({
  text,
  locale,
}: {
  text: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard is blocked in some embedded and insecure contexts.
         The text is selectable either way, so there is nothing to
         recover from — just don't claim it worked. */
    }
  }

  return (
    <div className="card mt-8 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <h2 className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
          {t(locale, {
            en: "Your message",
            id: "Pesan Anda",
          })}
        </h2>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="gap-1.5"
          onClick={copy}
        >
          {copied ? (
            <Check className="text-primary size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
          {copied
            ? t(locale, { en: "Copied", id: "Tersalin" })
            : t(locale, { en: "Copy", id: "Salin" })}
        </Button>
      </div>

      <pre className="text-muted-foreground overflow-x-auto px-5 py-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
        {text}
      </pre>

      {/* Announced only when it flips, so the confirmation is not read
          out on every render. */}
      <span aria-live="polite" className="sr-only">
        {copied ? t(locale, { en: "Message copied", id: "Pesan tersalin" }) : ""}
      </span>
    </div>
  );
}
