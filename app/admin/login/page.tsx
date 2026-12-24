import { Logo } from "@/components/site/logo";
import { SignInForm } from "@/components/admin/sign-in-form";
import { isSignInConfigured, safeAdminPath } from "@/lib/admin/session";

export const metadata = { title: "Sign in" };

/* The environment is read per request, not baked in at build time. */
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-12">
      <div>
        <Logo locale="en" />
      </div>
      <h1 className="mt-10 text-3xl font-bold tracking-tight">Admin sign in</h1>
      {isSignInConfigured() ? (
        <SignInForm next={safeAdminPath(next)} />
      ) : (
        <p className="text-muted-foreground mt-4 text-body">
          The panel is locked because no admin password has been set on this
          server. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET, then redeploy.
        </p>
      )}
    </main>
  );
}
