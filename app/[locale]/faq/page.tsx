import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MessageCircleMore } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/page-header";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { FaqSection } from "@/components/home/faq-section";
import { faqItems } from "@/lib/content/faq";
import { alternates, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { generalEnquiry } from "@/lib/whatsapp";
import { href, isLocale, t, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    title: id ? "Tanya Jawab" : "Frequently Asked Questions",
    description: id
      ? "Deposit, syarat lepas kunci, pembatalan, biaya antar, dan apa saja yang termasuk dalam tarif harian U-Move di Bali."
      : "Deposits, self-drive requirements, cancellation, delivery fees, and exactly what the U-Move daily rate covers in Bali.",
    alternates: alternates("/faq"),
  };
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;

  return (
    <>
      <JsonLd data={faqSchema(faqItems, lang)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "FAQ", path: `/${locale}/faq` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "FAQ", id: "Tanya Jawab" }) },
        ]}
        eyebrow={t(lang, { en: "Questions", id: "Pertanyaan" })}
        title={t(lang, {
          en: "Everything guests ask, and the honest answer to each.",
          id: "Semua yang ditanyakan tamu, dan jawaban jujurnya.",
        })}
        lede={t(lang, {
          en: "Eight questions, answered at the length they actually deserve. If yours is not here, the WhatsApp number at the bottom of this page is answered by a person, usually within the hour.",
          id: "Delapan pertanyaan, dijawab sepanjang yang memang dibutuhkan. Bila pertanyaan Anda belum ada, nomor WhatsApp di bawah halaman ini dijawab oleh manusia, biasanya dalam satu jam.",
        })}
      />

      <FaqSection
        locale={lang}
        items={faqItems}
        showAllLink={false}
        title={t(lang, {
          en: "All of it, in one place.",
          id: "Semuanya, dalam satu tempat.",
        })}
        lede={t(lang, {
          en: "Rates, deposits, documents, cancellation and the rules about leaving the island. Nothing here is written to be technically true and practically misleading.",
          id: "Tarif, deposit, dokumen, pembatalan, dan aturan keluar pulau. Tidak ada satu pun di sini yang ditulis agar benar secara teknis tetapi menyesatkan dalam praktik.",
        })}
      />

      <section className="border-t py-section">
        <div className="shell">
          <Reveal className="card flex flex-col items-start gap-6 p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold">
                {t(lang, {
                  en: "Still stuck on something.",
                  id: "Masih ada yang mengganjal.",
                })}
              </h2>
              <p className="text-muted-foreground mt-3 text-[15px] leading-relaxed">
                {t(lang, {
                  en: "Ask it directly. There is no bot on the other end, and no form that has to be filled in before somebody will talk about a price.",
                  id: "Tanyakan langsung. Tidak ada bot di seberang, dan tidak ada formulir yang harus diisi sebelum ada yang mau bicara soal harga.",
                })}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 gap-2 px-6">
                <a
                  href={generalEnquiry(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircleMore className="size-4" aria-hidden />
                  {t(lang, { en: "Message us", id: "Kirim pesan" })}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 gap-2 px-6">
                <Link href={href(lang, "/contact")}>
                  {t(lang, { en: "Contact page", id: "Halaman kontak" })}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
