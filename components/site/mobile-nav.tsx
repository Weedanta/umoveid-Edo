"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ArrowUpRight } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { navItems } from "@/components/site/nav-links";
import { WA_DISPLAY, generalEnquiry } from "@/lib/whatsapp";
import { chrome, href, t, type Locale } from "@/lib/i18n";

/**
 * Full-height navigation drawer for phones.
 *
 * Services are listed flat rather than behind an accordion. With only
 * six of them, an extra tap to see the list buys nothing.
 */
export function MobileNav({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 lg:hidden"
          aria-label={t(locale, { en: "Open menu", id: "Buka menu" })}
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-full border-l p-0 sm:max-w-sm">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="sr-only">
            {t(locale, { en: "Navigation", id: "Navigasi" })}
          </SheetTitle>
          <Logo locale={locale} />
        </SheetHeader>

        <nav className="flex flex-col gap-1 overflow-y-auto px-3 py-5">
          {navItems.map((item) => (
            <div key={item.path}>
              {item.children ? (
                <>
                  <p className="text-muted-foreground px-3 pt-4 pb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
                    {t(locale, item.label)}
                  </p>
                  {item.children.map((child) => (
                    <Link
                      key={child.path}
                      href={href(locale, child.path)}
                      onClick={close}
                      className="hover:bg-accent flex min-h-11 items-center rounded-lg px-3 text-[15px] transition-colors"
                    >
                      {t(locale, child.label)}
                    </Link>
                  ))}
                </>
              ) : (
                <Link
                  href={href(locale, item.path)}
                  onClick={close}
                  className="hover:bg-accent flex min-h-11 items-center rounded-lg px-3 font-medium transition-colors"
                >
                  {t(locale, item.label)}
                </Link>
              )}
            </div>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t px-5 py-5">
          <Button asChild size="lg" className="w-full">
            <Link href={href(locale, "/fleet")} onClick={close}>
              {t(locale, chrome.nav.book)}
            </Link>
          </Button>
          <a
            href={generalEnquiry(locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground flex min-h-11 items-center justify-center gap-2 text-sm transition-colors"
          >
            {WA_DISPLAY}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
