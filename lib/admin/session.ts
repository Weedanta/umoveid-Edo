import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Admin sign-in without a database.
 *
 * One shared password and a signed cookie, both driven by server only
 * environment variables. It keeps strangers out until Supabase Auth and
 * the owner, admin and staff roles from PRD 13 are connected; it cannot
 * tell one member of staff from another.
 *
 * Nothing here has a fallback. With a variable missing or too short,
 * every check fails and the panel stays shut.
 */

export const SESSION_COOKIE = "umove_admin";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const MIN_PASSWORD = 12;
const MIN_SECRET = 32;

function credentials() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (password.length < MIN_PASSWORD || secret.length < MIN_SECRET) return null;
  return { password, secret };
}

function mac(key: string | Buffer, text: string) {
  return createHmac("sha256", key).update(text).digest();
}

/** The password is part of the key, so changing it signs everyone out. */
function sign(expires: string, { password, secret }: { password: string; secret: string }) {
  return mac(mac(secret, `key:${password}`), `session:${expires}`);
}

export function isSignInConfigured() {
  return credentials() !== null;
}

/** Compares digests, so timing gives away neither content nor length. */
export function isAdminPassword(given: string) {
  const stored = credentials();
  if (!stored) return false;
  return timingSafeEqual(
    mac(stored.secret, given),
    mac(stored.secret, stored.password),
  );
}

export function createSessionToken(now = Date.now()) {
  const stored = credentials();
  if (!stored) return null;
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, stored).toString("base64url")}`;
}

export function isValidSession(token: string | undefined, now = Date.now()) {
  const stored = credentials();
  if (!stored || !token) return false;

  const [expires, signature, ...rest] = token.split(".");
  if (!signature || rest.length > 0 || !/^\d+$/.test(expires)) return false;

  const given = Buffer.from(signature, "base64url");
  const expected = sign(expires, stored);
  if (given.length !== expected.length) return false;

  return timingSafeEqual(given, expected) && Number(expires) > now;
}

/** Only ever send someone back into the panel, never to another site. */
export function safeAdminPath(value: unknown) {
  if (typeof value !== "string") return "/admin";
  return /^\/admin(?:[/?]|$)/.test(value) && !value.startsWith("/admin/login")
    ? value
    : "/admin";
}
