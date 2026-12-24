import type { Metadata, Viewport } from "next";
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
 * Document for everything under `/admin`. The navigation lives one level
 * down in `(panel)`, so the sign-in page is not wrapped in links nobody
 * can use yet.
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
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
