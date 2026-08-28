"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavigationMenu } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { ServicesMegaMenu } from "@/components/site/nav/services-mega-menu";
import { navItems } from "@/components/site/nav-links";
import { href, t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Shared by the plain links and the Services trigger, so the two never
 *  drift apart by a pixel of padding. */
const ITEM =
  "flex h-9 items-center rounded-full px-3.5 text-[13.5px] font-medium transition-colors";

/**
 * Desktop navigation.
 *
 * Radix NavigationMenu rather than a DropdownMenu: a dropdown is a menu
 * of commands and announces itself that way, while this is a panel of
 * links inside a nav landmark. It also gives the panel hover intent and
 * arrow key movement without any of that being written here.
 *
 * No Viewport. Its one advantage is animating between panels of
 * different sizes, and there is only one panel. Dropping it removes a
 * wrapper, and with it a dependency on a ResizeObserver measurement
 * that has to land before the menu has any height at all.
 */
export function DesktopNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname.startsWith(`/${locale}${path}`);

  return (
    <NavigationMenu.Root
      className="relative hidden lg:flex"
      delayDuration={90}
      aria-label="Main"
    >
      <NavigationMenu.List className="flex items-center gap-0.5">
        {navItems.map((item) => (
          <NavigationMenu.Item key={item.path}>
            {item.children ? (
              <>
                <NavigationMenu.Trigger
                  className={cn(
                    ITEM,
                    "hover:bg-ink-800 group gap-1",
                    isActive(item.path) ? "text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  {t(locale, item.label)}
                  <ChevronDown
                    className="size-3.5 opacity-60 transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden
                  />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content
                  className={cn(
                    "absolute top-full left-1/2 z-50 mt-3 w-[46rem] max-w-[calc(100vw-2rem)] -translate-x-1/2",
                    "border-ink-700 bg-ink-900/95 rounded-card border shadow-2xl shadow-black/50 backdrop-blur-xl",
                    "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-top-1",
                    "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-top-1",
                  )}
                >
                  <ServicesMegaMenu locale={locale} />
                </NavigationMenu.Content>
              </>
            ) : (
              <NavigationMenu.Link asChild>
                <Link
                  href={href(locale, item.path)}
                  className={cn(
                    ITEM,
                    "hover:bg-ink-800",
                    isActive(item.path) ? "text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  {t(locale, item.label)}
                </Link>
              </NavigationMenu.Link>
            )}
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
