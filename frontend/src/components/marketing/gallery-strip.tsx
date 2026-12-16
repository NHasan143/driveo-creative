"use client";

import Image from "next/image";
import { useRef } from "react";
import { RailArrows } from "@/components/marketing/rail-arrows";

interface GalleryStripProps {
  images: string[];
  labels: { previous: string; next: string };
  alt?: string;
}

/** A row of rounded photographs that scrolls sideways, with the round arrows on either end from 1024px. */
export function GalleryStrip({ images, labels, alt = "" }: GalleryStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  function move(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const rtl = getComputedStyle(track).direction === "rtl";
    track.scrollBy({ left: ((card?.offsetWidth ?? 260) + 12) * direction * (rtl ? -1 : 1), behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div ref={trackRef} className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 md:-mx-8 md:px-8 lg:mx-0 lg:px-0">
        {images.map((src) => (
          <div key={src} className="relative aspect-[254/190] w-[60%] shrink-0 snap-start overflow-hidden rounded-xl sm:w-[16rem] lg:w-[calc((100%-3rem)/5)]">
            <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 18vw, 60vw" className="object-cover" />
          </div>
        ))}
      </div>
      <RailArrows
        labels={labels}
        canPrevious
        canNext
        onPrevious={() => move(-1)}
        onNext={() => move(1)}
        className="pointer-events-none absolute inset-x-[-1.5rem] top-1/2 hidden -translate-y-1/2 justify-between lg:flex [&>button]:pointer-events-auto"
      />
    </div>
  );
}
