"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays, CarFront, LayoutDashboard, ListChecks, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bookings", icon: ListChecks },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/fleet", label: "Fleet", icon: CarFront },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

/**
 * Admin navigation.
 *
 * A bottom bar on phones and a rail on desktop, from the same list.
 * PRD 9 is explicit that this panel gets used from a phone at the
 * airport, so the phone layout is the one that has to work first.
 */
export function AdminNav({ variant }: { variant: "rail" | "bar" }) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  if (variant === "bar") {
    return (
      <nav
        aria-label="Admin sections"
        className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="grid grid-cols-5">
          {ADMIN_LINKS.map((link) => {
            const active = isActive(link.href, link.exact);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <link.icon className="size-5" aria-hidden />
                  <span className="truncate">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Admin sections" className="hidden lg:block">
      <ul className="space-y-1">
        {ADMIN_LINKS.map((link) => {
          const active = isActive(link.href, link.exact);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <link.icon className="size-4 shrink-0" aria-hidden />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
