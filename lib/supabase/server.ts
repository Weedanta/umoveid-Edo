/**
 * Server Supabase client for Server Components, Server Actions and Route
 * Handlers. PRD section 11.1.
 *
 * Still the anon key, still subject to RLS. The difference from the browser
 * client is where the session lives: it is read from and written back to the
 * request cookies, so a signed in admin stays signed in across a server render
 * and the refreshed token reaches the browser.
 */

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

function env(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return value;
}

/**
 * Async because `cookies()` is async in this version of Next. Create the
 * client inside the request that uses it and never hoist it to module scope:
 * one cached client would leak one visitor's session into another's render.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    env("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    env("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot write cookies. Swallowing this is the
            // documented pattern: middleware refreshes the session on the way
            // in, so the only thing lost here is a duplicate write.
          }
        },
      },
    },
  );
}
