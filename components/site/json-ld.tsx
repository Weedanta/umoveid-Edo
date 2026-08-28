/**
 * Renders a schema.org object as a JSON-LD script tag.
 *
 * Kept as a component so pages never hand-write the script element and
 * never forget to stringify, which is the usual way structured data
 * silently stops validating.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
