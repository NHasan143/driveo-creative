"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { RailArrows } from "@/components/marketing/rail-arrows";
import { StarHalfIcon, StarIcon } from "@/components/icons/design-icons";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";
import { SectionHeader } from "./heading";

interface ReviewsSectionProps {
  copy: Dictionary["site"]["reviews"];
  labels: { previous: string; next: string };
  className?: string;
}

const AVATARS = ["/media/v2/people/guest-1.jpg", "/media/v2/people/guest-2.jpg", "/media/v2/people/guest-3.jpg"];

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-0.5 text-[#f4a100]">
      {[1, 2, 3, 4, 5].map((star) =>
        rating >= star ? (
          <StarIcon key={star} className="size-4" />
        ) : rating > star - 1 ? (
          <StarHalfIcon key={star} className="size-4 rtl:-scale-x-100" />
        ) : (
          <StarIcon key={star} className="size-4 opacity-25" />
        ),
      )}
    </span>
  );
}

/** "Words from our guests": review cards; the selected one turns ink. The arrows move the selection. */
export function ReviewsSection({ copy, labels, className }: ReviewsSectionProps) {
  const [active, setActive] = useState(Math.min(1, copy.items.length - 1));
  const trackRef = useRef<HTMLDivElement>(null);
  const last = copy.items.length - 1;

  function select(index: number) {
    const next = Math.max(0, Math.min(last, index));
    setActive(next);
    const track = trackRef.current;
    const card = track?.children[next] as HTMLElement | undefined;
    if (track && card && track.scrollWidth > track.clientWidth) {
      const padding = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
      track.scrollBy({ left: card.getBoundingClientRect().left - track.getBoundingClientRect().left - padding, behavior: "smooth" });
    }
  }

  const arrows = (
    <RailArrows
      labels={labels}
      canPrevious={active > 0}
      canNext={active < last}
      onPrevious={() => select(active - 1)}
      onNext={() => select(active + 1)}
    />
  );

  return (
    <section className={cn("overflow-hidden bg-white py-14 xl:py-[4.375rem]", className)}>
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <div className="flex items-end justify-between gap-6">
          <SectionHeader label={copy.label} lead={copy.title} />
          <div className="hidden shrink-0 md:block">{arrows}</div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar -mx-5 -my-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 py-4 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
        >
          {copy.items.map((review, index) => {
            const dark = index === active;
            return (
              <figure
                key={review.name}
                onClick={() => setActive(index)}
                className={cn(
                  "relative flex w-[85%] shrink-0 cursor-pointer snap-start flex-col justify-between gap-8 rounded-[1.25rem] border p-6 transition-colors duration-300 sm:w-[22rem] lg:w-auto xl:min-h-[21.875rem]",
                  dark ? "border-char bg-char" : "border-[#eaeaea] bg-white shadow-[0_4px_8px_rgba(0,0,0,0.06)]",
                )}
              >
                <div className="flex flex-col gap-6 xl:gap-8">
                  <div className="flex items-center gap-2">
                    <Stars rating={Number(review.rating)} />
                    <span className="sr-only">{copy.ratingLabel.replace("{rating}", review.rating)}</span>
                    <span aria-hidden="true" className={cn("text-base leading-[1.5] font-semibold", dark ? "text-white" : "text-stone-text")}>
                      {review.rating}/5
                    </span>
                  </div>
                  <blockquote className={cn("text-base leading-[1.55] xl:text-lg", dark ? "text-white" : "text-stone-text")}>
                    {review.quote}
                  </blockquote>
                </div>
                <figcaption className="flex items-center gap-4">
                  <Image src={AVATARS[index % AVATARS.length]} alt="" width={56} height={56} className="size-14 shrink-0 rounded-xl object-cover" />
                  <span className="flex flex-col gap-1.5">
                    <span className={cn("font-display text-lg leading-[1.1] font-semibold", dark ? "text-white" : "text-char")}>{review.name}</span>
                    <span className={cn("text-sm leading-[1.4]", dark ? "text-[#c4c4c4]" : "text-ash")}>{review.place}</span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="flex justify-center md:hidden">{arrows}</div>
      </div>
    </section>
  );
}
