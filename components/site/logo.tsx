import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

/**
 * Official U Move Brand Logo.
 *
 * Displays the official U-Move logo mark and typography across navbar, mobile drawer, and footer.
 */
export function Logo({
  locale,
  className,
  imageClassName,
}: {
  locale: Locale;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <Link
      href={`/${locale}`}
      aria-label="U-Move, home"
      className={cn(
        "group inline-flex items-center rounded-md transition-opacity hover:opacity-90",
        className,
      )}
    >
      <div className={cn("relative flex h-9 sm:h-10 items-center", imageClassName)}>
        <Image
          src="/logo.jpg"
          alt="U Move - Travel · Rental · Experience"
          width={150}
          height={50}
          priority
          className="h-full w-auto object-contain rounded-md"
        />
      </div>
    </Link>
  );
}

