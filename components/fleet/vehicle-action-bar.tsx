import { Button } from "@/components/ui/button";
import { chrome, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";

/**
 * Price and a jump to the quote form, pinned on phones.
 *
 * On a narrow screen the form sits under the photos, the specs, the rate
 * card and the calendar. Without this the way to book is the last thing
 * a visitor finds.
 */
export function VehicleActionBar({ locale, rate }: { locale: Locale; rate: number }) {
  return (
    <div
      data-action-bar
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <div className="shell flex items-center justify-between gap-4 py-3">
        <p className="text-muted-foreground text-sm">
          {t(locale, chrome.common.from)}
          <span className="tnum text-foreground block text-lg leading-tight font-bold">
            {idr(rate)}
          </span>
        </p>
        <Button asChild className="h-12 px-6 text-[15px]">
          <a href="#quote">{t(locale, chrome.common.checkAvailability)}</a>
        </Button>
      </div>
    </div>
  );
}
