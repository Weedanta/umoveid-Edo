import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";

/**
 * Admin shell: a rail on desktop, a header and bottom bar on phones.
 *
 * It does not check the session. Layouts are not re-run on navigation,
 * so each page calls `requireAdmin` for itself.
 */
export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* --- desktop rail --- */}
      <aside className="bg-sidebar sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r lg:flex">
        <div className="flex h-[72px] items-center border-b px-5">
          <Logo locale="en" />
        </div>

        <div className="flex-1 p-3">
          <AdminNav variant="rail" />
        </div>

        <div className="border-t p-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2"
          >
            <Link href="/en" target="_blank">
              <ExternalLink className="size-4" aria-hidden />
              View website
            </Link>
          </Button>
          <SignOutButton className="w-full justify-start gap-2" />
        </div>
      </aside>

      {/* --- phone header --- */}
      <header className="bg-background/95 sticky top-0 z-40 flex h-14 items-center justify-between border-b px-4 backdrop-blur-xl lg:hidden">
        <Logo locale="en" />
        <SignOutButton className="h-11 gap-2" />
      </header>

      {/* Bottom bar is 56px plus the safe area, so the last row of any
          table stays reachable above it. */}
      <main className="w-full min-w-0 flex-1 pb-24 lg:pb-0">{children}</main>

      <AdminNav variant="bar" />
    </div>
  );
}
