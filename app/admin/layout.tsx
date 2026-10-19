import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { fontVariables } from "@/app/fonts";
import "../globals.css";

/** Never indexed, and no crawler should follow into operational data. */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | U-Move Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

/**
 * Admin shell.
 *
 * TODO before launch: this layout is where the Supabase session guard
 * goes. Every route beneath it must require a profile with role owner,
 * admin or staff, per PRD 13. Right now it is open, because the whole
 * panel runs against the dummy dataset.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    /* A second root layout. The public site's root lives at
       `app/[locale]/layout.tsx` so that `<html lang>` can follow the
       locale segment, which leaves `/admin` to carry its own. */
    <html
      lang="en"
      className={`${fontVariables} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <div className="flex min-h-full flex-col lg:flex-row">
          {/* --- desktop rail --- */}
          <aside className="bg-sidebar hidden w-60 shrink-0 flex-col border-r lg:flex">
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
            </div>
          </aside>

          {/* --- phone header --- */}
          <header className="bg-background/95 sticky top-0 z-40 flex h-14 items-center justify-between border-b px-4 backdrop-blur-xl lg:hidden">
            <Logo locale="en" />
            <span className="text-muted-foreground text-xs font-semibold tracking-[0.14em] uppercase">
              Admin
            </span>
          </header>

          {/* Bottom bar is 56px plus the safe area, so the last row of any
              table stays reachable above it. */}
          <main className="w-full min-w-0 flex-1 pb-24 lg:pb-0">{children}</main>

          <AdminNav variant="bar" />
        </div>

        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
