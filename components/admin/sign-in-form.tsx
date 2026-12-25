"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, {});

  return (
    <form action={action} className="mt-8">
      <input type="hidden" name="next" value={next} />
      <Label htmlFor="admin-password" className="text-base">
        Password
      </Label>
      <Input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "admin-password-error" : undefined}
        className="mt-2 h-12 text-base md:text-base"
      />
      <p
        id="admin-password-error"
        role="alert"
        className="text-destructive mt-2 text-base empty:hidden"
      >
        {state.error}
      </p>
      <Button type="submit" disabled={pending} className="mt-5 h-12 w-full text-base">
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
