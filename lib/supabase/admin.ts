/**
 * Service role Supabase client.
 *
 * ############################################################################
 * # WARNING
 * #
 * # SUPABASE_SERVICE_ROLE_KEY BYPASSES EVERY ROW LEVEL SECURITY POLICY.
 * # A client built here can read every customer record, every passport scan
 * # and every booking, and can write anything it likes.
 * #
 * # NEVER import this module from a Client Component, and never from a module
 * # a Client Component imports. Anything reachable from "use client" is
 * # shipped to the browser, and shipping this key means handing the whole
 * # database to whoever opens devtools.
 * #
 * # Route Handlers, Server Actions and Edge Functions only. The key must never
 * # be prefixed NEXT_PUBLIC_. PRD section 13.2.
 * ############################################################################
 *
 * Legitimate uses are narrow: the Midtrans webhook writing a payment, the
 * booking status page looking a code up for a guest who is not signed in, and
 * admin jobs that run without a user session. Anything a signed in user does
 * on their own behalf belongs in lib/supabase/server.ts, where RLS still
 * applies.
 */

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Belt and braces on top of the import rule above. If this module ever reaches
 * the browser through a stray import, it fails loudly at load time instead of
 * quietly leaking the key into a bundle.
 */
if (typeof window !== "undefined") {
  throw new Error(
    "lib/supabase/admin.ts was imported in the browser. The service role key must never leave the server.",
  );
}

function env(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return value;
}

/**
 * No session persistence and no token refresh: this client authenticates with
 * a static key and has no user to keep signed in. Leaving the auth machinery
 * on would have it try to write cookies that do not exist on the server.
 */
export function createAdminClient() {
  return createSupabaseClient(
    env("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    env("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
