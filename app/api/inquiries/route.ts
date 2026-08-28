import { NextResponse } from "next/server";
import { z } from "zod";
import { fieldErrors, inquirySchema } from "@/lib/validators";
import { createInquiry } from "@/lib/data/repo";

/**
 * POST /api/inquiries
 *
 * PRD SV-05 and SV-06. The quote path for corporate travel and
 * long-term rental, and the general contact form.
 *
 * Validated with the same `inquirySchema` the browser ran, so a crafted
 * request without the form cannot write a record the form would have
 * refused.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  /* Honeypot. A field no human can see and no human can focus, so
     anything in it came from something filling every input on the page.
     Answered with a 201 rather than an error, because telling a bot
     which check it failed is how the next attempt gets past it. */
  const trap = (body as { website?: unknown } | null)?.website;
  if (typeof trap === "string" && trap.trim() !== "") {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_FAILED",
        fields: fieldErrors(parsed.error as z.ZodError),
      },
      { status: 422 },
    );
  }

  const input = parsed.data;

  /* Written through the repository rather than into a local array, so
     the record lands in the same store the admin list reads. */
  const inquiry = await createInquiry({
    inquiryType: input.inquiryType,
    name: input.name,
    company: input.company || undefined,
    email: input.email,
    whatsapp: input.whatsapp,
    message: input.message,
  });

  /* Stands in for the notification the admin gets. Once Supabase is in
     place this becomes a database webhook into WhatsApp Business, per
     PRD 18 phase 2. */
  console.info(
    `[inquiries] ${inquiry.inquiry_type} from ${inquiry.name} <${inquiry.email}>`,
  );

  return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
}
