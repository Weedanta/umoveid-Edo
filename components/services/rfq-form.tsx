"use client";

import { useId, useState } from "react";
import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { t, type Copy, type Locale } from "@/lib/i18n";
import { fieldErrors, inquirySchema, type InquiryInput } from "@/lib/validators";
import { cn } from "@/lib/utils";

type InquiryType = InquiryInput["inquiryType"];

const TYPE_LABELS: Record<InquiryType, Copy> = {
  corporate: { en: "Corporate travel", id: "Perjalanan korporat" },
  long_term: { en: "Long-term rental", id: "Sewa jangka panjang" },
  tour: { en: "Tour package", id: "Paket tur" },
  other: { en: "Something else", id: "Lainnya" },
};

const EMPTY = { name: "", company: "", email: "", whatsapp: "", message: "" };

/**
 * Request for quote. PRD SV-05 and SV-06.
 *
 * These two services are deliberately not a checkout: the transaction
 * value is large and the terms are negotiated, so the honest interface
 * is a short brief that starts a conversation, not a total that pretends
 * the price was ever fixed.
 *
 * The same `inquirySchema` runs here and in the route handler, so a
 * message that clears this form cannot be rejected by the server for a
 * different reason, and a crafted POST cannot skip the rules.
 */
export function RfqForm({
  locale,
  defaultType,
  showTypePicker = false,
  prompt,
}: {
  locale: Locale;
  defaultType: InquiryType;
  /** Contact page shows the picker; the two service pages lock the type. */
  showTypePicker?: boolean;
  /** Placeholder guidance for the message field, per surface. */
  prompt?: string;
}) {
  const uid = useId();
  const [type, setType] = useState<InquiryType>(defaultType);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [trap, setTrap] = useState("");

  function patch(next: Partial<typeof EMPTY>) {
    setValues((current) => ({ ...current, ...next }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;

    const parsed = inquirySchema.safeParse({ ...values, inquiryType: type });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setState("sending");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website: trap }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as
          | { fields?: Record<string, string> }
          | null;
        if (body?.fields) setErrors(body.fields);
        throw new Error("request failed");
      }

      setState("sent");
      setValues(EMPTY);
    } catch {
      setState("idle");
      toast.error(
        t(locale, {
          en: "That did not send. Try again, or message us on WhatsApp.",
          id: "Pesan gagal terkirim. Coba lagi, atau hubungi kami lewat WhatsApp.",
        }),
      );
    }
  }

  if (state === "sent") {
    return (
      <div className="card p-8 text-center lg:p-12">
        <span className="bg-secondary text-primary mx-auto grid size-14 place-items-center rounded-full">
          <CircleCheck className="size-7" aria-hidden />
        </span>
        <h3 className="mt-6 text-2xl font-bold">
          {t(locale, { en: "That is with us.", id: "Sudah kami terima." })}
        </h3>
        <p className="text-muted-foreground mx-auto mt-3 max-w-md text-[15px] leading-relaxed">
          {t(locale, {
            en: "A quote comes back inside one business day, usually the same afternoon. If it is urgent, message the WhatsApp number and mention that you filled this in.",
            id: "Penawaran kembali dalam satu hari kerja, biasanya sore itu juga. Bila mendesak, hubungi nomor WhatsApp kami dan sebutkan bahwa Anda sudah mengisi formulir ini.",
          })}
        </p>
        <Button
          variant="outline"
          className="mt-7 h-11 px-5"
          onClick={() => setState("idle")}
        >
          {t(locale, { en: "Send another", id: "Kirim lagi" })}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="card p-7 lg:p-9">
      {/* Bot trap. Off-screen rather than display:none, which some
          crawlers skip, and never focusable by a keyboard user. */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(event) => setTrap(event.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {showTypePicker && (
          <Field
            id={`${uid}-type`}
            label={t(locale, { en: "What is this about", id: "Tentang apa" })}
            className="sm:col-span-2"
          >
            <Select value={type} onValueChange={(value) => setType(value as InquiryType)}>
              <SelectTrigger id={`${uid}-type`} className="h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(TYPE_LABELS) as InquiryType[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {t(locale, TYPE_LABELS[key])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}

        <Field
          id={`${uid}-name`}
          label={t(locale, { en: "Your name", id: "Nama Anda" })}
          error={errors.name}
        >
          <Input
            id={`${uid}-name`}
            className="h-11"
            value={values.name}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </Field>

        <Field
          id={`${uid}-company`}
          label={t(locale, { en: "Company", id: "Perusahaan" })}
          hint={t(locale, { en: "Optional", id: "Opsional" })}
          error={errors.company}
        >
          <Input
            id={`${uid}-company`}
            className="h-11"
            value={values.company}
            autoComplete="organization"
            aria-invalid={Boolean(errors.company)}
            onChange={(event) => patch({ company: event.target.value })}
          />
        </Field>

        <Field
          id={`${uid}-email`}
          label={t(locale, { en: "Email", id: "Email" })}
          hint={t(locale, {
            en: "Where the written quote is sent",
            id: "Tujuan pengiriman penawaran tertulis",
          })}
          error={errors.email}
        >
          <Input
            id={`${uid}-email`}
            type="email"
            inputMode="email"
            className="h-11"
            value={values.email}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            onChange={(event) => patch({ email: event.target.value })}
          />
        </Field>

        <Field
          id={`${uid}-whatsapp`}
          label={t(locale, { en: "WhatsApp number", id: "Nomor WhatsApp" })}
          hint={t(locale, {
            en: "Include the country code, for example +61",
            id: "Sertakan kode negara, misalnya +62",
          })}
          error={errors.whatsapp}
        >
          <Input
            id={`${uid}-whatsapp`}
            type="tel"
            inputMode="tel"
            className="h-11"
            value={values.whatsapp}
            autoComplete="tel"
            aria-invalid={Boolean(errors.whatsapp)}
            onChange={(event) => patch({ whatsapp: event.target.value })}
          />
        </Field>

        <Field
          id={`${uid}-message`}
          label={t(locale, { en: "What do you need", id: "Apa yang Anda butuhkan" })}
          hint={
            prompt ??
            t(locale, {
              en: "Dates, headcount, vehicles and anything with a deadline on it.",
              id: "Tanggal, jumlah orang, kendaraan, dan hal apa pun yang punya tenggat.",
            })
          }
          error={errors.message}
          className="sm:col-span-2"
        >
          <Textarea
            id={`${uid}-message`}
            rows={5}
            className="resize-y"
            value={values.message}
            aria-invalid={Boolean(errors.message)}
            onChange={(event) => patch({ message: event.target.value })}
          />
        </Field>
      </div>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
          {t(locale, {
            en: "We use these details to answer this enquiry and nothing else. See the privacy policy for how long we keep them.",
            id: "Data ini kami pakai untuk menjawab pertanyaan ini dan tidak untuk hal lain. Lihat kebijakan privasi untuk lama penyimpanannya.",
          })}
        </p>

        <Button
          type="submit"
          size="lg"
          disabled={state === "sending"}
          className="h-12 gap-2 px-6"
        >
          {state === "sending" ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <Send className="size-4" aria-hidden />
          )}
          {state === "sending"
            ? t(locale, { en: "Sending", id: "Mengirim" })
            : t(locale, { en: "Request a quote", id: "Minta penawaran" })}
        </Button>
      </div>
    </form>
  );
}

/** Label, control, then hint or error. Labels never collapse into placeholders. */
function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label
        htmlFor={id}
        className="text-muted-foreground mb-1.5 block text-[11px] font-semibold tracking-[0.14em] uppercase"
      >
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className={cn("text-destructive mt-1.5 text-xs")}>
          {error}
        </p>
      ) : (
        hint && <p className="text-muted-foreground mt-1.5 text-xs">{hint}</p>
      )}
    </div>
  );
}
