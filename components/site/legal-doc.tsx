import { Reveal } from "@/components/motion/reveal";
import { t, type Copy, type Locale } from "@/lib/i18n";

export interface LegalSection {
  /** Anchor id, also used as the React key. */
  id: string;
  title: Copy;
  body?: Copy[];
  /** Bulleted points, rendered after the paragraphs. */
  list?: Copy[];
  /** Term and detail pairs, for retention and liability tables. */
  rows?: Array<{ term: Copy; detail: Copy }>;
}

/**
 * Shared renderer for the two long legal pages. PRD 21.
 *
 * Numbered sections with real anchors, so a clause can be linked to in
 * a WhatsApp reply rather than described as "the bit about fuel". The
 * contents column sticks on desktop and simply sits at the top on a
 * phone, which keeps the document navigable without a second layout.
 */
export function LegalDoc({
  locale,
  sections,
  updated,
}: {
  locale: Locale;
  sections: LegalSection[];
  /** ISO date the wording last changed. */
  updated: string;
}) {
  const stamp = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(updated));

  return (
    <section className="pb-section lg:pb-section-lg">
      <div className="shell grid gap-12 lg:grid-cols-[0.32fr_0.68fr] lg:gap-16">
        <nav
          aria-label={t(locale, { en: "Contents", id: "Daftar isi" })}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <p className="eyebrow">{t(locale, { en: "Contents", id: "Daftar isi" })}</p>
          <ol className="mt-5 space-y-2.5">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-muted-foreground hover:text-foreground flex min-h-11 items-center gap-3 text-sm transition-colors"
                >
                  <span className="tnum text-fg-faint shrink-0 text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {t(locale, section.title)}
                </a>
              </li>
            ))}
          </ol>

          <p className="text-muted-foreground mt-8 text-xs leading-relaxed">
            {t(locale, { en: "Last updated", id: "Terakhir diperbarui" })}{" "}
            <time dateTime={updated}>{stamp}</time>
          </p>
        </nav>

        <div className="min-w-0 space-y-14">
          {sections.map((section, index) => (
            <Reveal
              as="article"
              key={section.id}
              id={section.id}
              className="scroll-mt-28"
            >
              <p className="eyebrow tnum">{String(index + 1).padStart(2, "0")}</p>
              <h2 className="mt-3 text-2xl font-bold sm:text-[1.75rem]">
                {t(locale, section.title)}
              </h2>

              {section.body?.map((paragraph) => (
                <p
                  key={paragraph.en}
                  className="text-muted-foreground mt-4 text-[16px] leading-relaxed"
                >
                  {t(locale, paragraph)}
                </p>
              ))}

              {section.list && (
                <ul className="mt-5 space-y-3">
                  {section.list.map((item) => (
                    <li
                      key={item.en}
                      className="text-muted-foreground flex gap-3 text-[16px] leading-relaxed"
                    >
                      <span className="bg-primary mt-2.5 size-1.5 shrink-0 rounded-full" aria-hidden />
                      <span>{t(locale, item)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.rows && (
                <dl className="card mt-6 divide-y">
                  {section.rows.map((row) => (
                    <div
                      key={row.term.en}
                      className="grid gap-1.5 px-5 py-4 sm:grid-cols-[0.42fr_0.58fr] sm:gap-6"
                    >
                      <dt className="text-[15px] font-semibold">{t(locale, row.term)}</dt>
                      <dd className="text-muted-foreground text-[15px] leading-relaxed">
                        {t(locale, row.detail)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
