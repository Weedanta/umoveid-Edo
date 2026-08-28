import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { MotionRoot } from "@/components/motion/motion-root";
import "./globals.css";

/* One family for the whole site. Geist was drawn for screens at both
   ends of the scale, so a 5rem headline and a 17px paragraph stay in
   the same voice without a second face to download. */
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

/* Every figure: prices, dates, plate numbers, the ledger row numbers.
   Monospaced by construction, so a price column never shuffles as the
   digits change. */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://umove.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "U-Move | Premium Car Rental and Private Driver in Bali",
    template: "%s | U-Move",
  },
  description:
    "Chauffeured Denza D9, Alphard, Hiace and Fortuner across Bali. Real photos, published rates, and availability you can check by date before you book.",
  keywords: [
    "car rental bali",
    "private driver bali",
    "denza d9 rental bali",
    "alphard rental bali",
    "ngurah rai airport transfer",
  ],
  openGraph: {
    type: "website",
    siteName: "U-Move",
    locale: "en_US",
    alternateLocale: "id_ID",
    title: "U-Move | Moving You Better",
    description:
      "Premium chauffeured travel in Bali. Transparent pricing, real fleet photos, live availability.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  width: "device-width",
  initialScale: 1,
  /* Zoom stays enabled. Disabling it fails WCAG and breaks the site for
     anyone who needs to enlarge a price table. */
  maximumScale: 5,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <MotionRoot />
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
