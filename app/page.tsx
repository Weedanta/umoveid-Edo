import { redirect } from "next/navigation";
import { defaultLocale } from "@/lib/i18n";

/**
 * The bare root has no content of its own. English is the default
 * because every piece of U-Move brand material is written in English
 * and the primary persona is a foreign visitor. PRD 1.5.
 */
export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
