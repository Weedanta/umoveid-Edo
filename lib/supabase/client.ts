/**
 * Browser Supabase client. PRD section 11.1.
 *
 * Carries the anon key, so every query it makes is filtered by RLS. That is
 * the safety net for anything interactive: the search widget, the booking
 * form, realtime subscriptions on the admin calendar. It can never see
 * vehicle_units, customers, bookings or customer_documents directly, which is
 * why availability goes through the `search_available_units` RPC instead.
 *
 * Never use this in a Server Component. Cookies read from `document` do not
 * exist there, so the session would silently come back null.
 */

import { createBrowserClient } from "@supabase/ssr";

function env(name: string, value: string | undefined) {
  if (!value) {
    // Failing here beats failing on the first query with a 401 that looks
    // like a permissions bug rather than a missing .env.local.
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return value;
}

/**
 * A new instance per call is intentional. `createBrowserClient` memoises the
 * underlying client internally, so components can call this freely without
 * opening a second websocket.
 */
export function createClient() {
  return createBrowserClient(
    env("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    env("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}
