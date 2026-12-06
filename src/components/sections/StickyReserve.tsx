"use client";

import { EventStatus } from "@/components/countdown/EventStatus";
import { Arrow } from "@/components/shared/Arrow";
import { Button } from "@/components/ui/button";
import { useInlineCtaVisible } from "@/hooks/use-inline-cta";
import { hero, reserveHref } from "@/lib/content";

export function StickyReserve() {
  const inlineVisible = useInlineCtaVisible();
  const shown = !inlineVisible;

  return (
    <div
      data-chrome
      data-stock="paper"
      data-shown={shown}
      inert={!shown}
      className="dock lg:hidden"
    >
      <span aria-hidden="true" className="progress-hairline" />
      <Button
        asChild
        variant="reserve"
        size="lg"
        className="min-h-[58px] w-full justify-between gap-3 px-4 py-2 text-left whitespace-normal"
      >
        <a href={reserveHref} target="_blank" rel="noopener" data-reserve="">
          <span className="min-w-0">
            <span className="block text-[17px] font-semibold">{hero.cta}</span>
            <EventStatus variant="dock" />
          </span>
          <Arrow />
        </a>
      </Button>
    </div>
  );
}
