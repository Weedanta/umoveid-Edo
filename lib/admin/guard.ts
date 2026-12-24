import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, isValidSession } from "@/lib/admin/session";

/**
 * Called first in every admin page, before any data is read.
 *
 * `proxy.ts` already turns visitors away, but a layout or a proxy rule is
 * easy to route around by accident. The page that reads customer records
 * checks for itself.
 */
export async function requireAdmin() {
  const store = await cookies();
  if (!isValidSession(store.get(SESSION_COOKIE)?.value)) {
    redirect("/admin/login");
  }
}
