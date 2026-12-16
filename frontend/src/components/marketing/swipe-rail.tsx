"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SwipeRailProps {
  children: ReactNode;
  /** Classes for the track; from `lg` the track usually becomes a grid. */
  className?: string;
  /** Hide the dots from this breakpoint up (when every card is visible). */
  dotsClassName?: string;
  label?: string;
}

/**
 * Cards in a row that phones swipe through, with the design's dots under them
 * (the current one in orange). Wider screens lay the cards out as a grid via `className`.
 */
export function SwipeRail({ children, className, dotsClassName = "lg:hidden", label }: SwipeRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const count = Children.count(children);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    function onScroll() {
      if (!track) return;
      const cards = Array.from(track.children) as HTMLElement[];
      const start = track.getBoundingClientRect().left;
      let best = 0;
      let bestDistance = Infinity;
      cards.forEach((card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - start);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      setActive(best);
    }
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  function goTo(index: number) {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;
    const padding = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
    const delta = card.getBoundingClientRect().left - track.getBoundingClientRect().left - padding;
    track.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        ref={trackRef}
        aria-label={label}
        className={cn("no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:overflow-visible lg:px-0 [&>*]:shrink-0 [&>*]:snap-start", className)}
      >
        {children}
      </div>
      {count > 1 && (
        <div className={cn("flex items-center justify-center gap-1.5", dotsClassName)}>
          {Array.from({ length: count }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${index + 1} / ${count}`}
              aria-current={index === active || undefined}
              onClick={() => goTo(index)}
              className="grid size-6 place-items-center"
            >
              <span
                className={cn(
                  "block rounded-full transition-all",
                  index === active ? "size-2.5 bg-[#f49a1f] ring-2 ring-[#f49a1f]/30" : "size-2 bg-[#d9d9d9]",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
