"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_SECONDS,
  createSessionToken,
  isAdminPassword,
  safeAdminPath,
} from "@/lib/admin/session";

export interface SignInState {
  error?: string;
}

/** Slows guessing down without being noticeable after a typo. */
const FAILED_DELAY_MS = 800;

const COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/admin",
} as const;

export async function signIn(
  _previous: SignInState,
  form: FormData,
): Promise<SignInState> {
  const password = form.get("password");
  const token =
    typeof password === "string" && isAdminPassword(password)
      ? createSessionToken()
      : null;

  if (!token) {
    await new Promise((resolve) => setTimeout(resolve, FAILED_DELAY_MS));
    return { error: "That password is not right. Check it and try again." };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, token, { ...COOKIE, maxAge: SESSION_SECONDS });
  redirect(safeAdminPath(form.get("next")));
}

export async function signOut() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...COOKIE, maxAge: 0 });
  redirect("/admin/login");
}
