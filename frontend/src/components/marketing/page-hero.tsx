import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PageHeroProps {
  image: string;
  imageAlt: string;
  lead: ReactNode;
  accent?: ReactNode;
  sub?: ReactNode;
  /** Buttons or checks under the subtitle. */
  children?: ReactNode;
  /** `service`: 568px (service pages, Chauffeur Tours); `page`: 454px (fleet, about, tour lists); `tall`: For chauffeurs / For Business. */
  size?: "service" | "page" | "tall";
  /** Leave space at the bottom for the booking panel (it overlaps the hero from 1024px up). */
  withBooking?: boolean;
  imagePosition?: string;
  /** Put the accent on its own line. */
  stacked?: boolean;
}

const heights = {
  service: "min-h-[25rem] lg:h-[35.5rem]",
  page: "min-h-[22rem] lg:h-[28.375rem]",
  tall: "min-h-[30rem] lg:h-[41rem]",
};

/**
 * Inner-page hero (design V2): photograph under a soft fade, a centred serif
 * title with a gold italic accent, and a short line in sand.
 */
export function PageHero({ image, imageAlt, lead, accent, sub, children, size = "page", withBooking = false, imagePosition, stacked = false }: PageHeroProps) {
  return (
    <section className="pt-[var(--header-height)]">
      <div className={cn("relative isolate flex items-center justify-center overflow-hidden bg-char text-white", heights[size])}>
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
          style={imagePosition ? { objectPosition: imagePosition } : undefined}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.16)_0%,rgba(0,0,0,0.055)_35%,rgba(0,0,0,0.02)_60%,rgba(0,0,0,0.5)_100%)]"
        />
        <div aria-hidden="true" className="absolute top-1/2 left-1/2 -z-10 h-[60%] w-[min(56rem,90%)] -translate-1/2 hero-glow opacity-80" />
        <div
          className={cn(
            "site-shell flex flex-col items-center gap-3 py-16 text-center xl:gap-4",
            withBooking && "lg:-mt-36",
          )}
        >
          <h1 className="animate-rise font-display text-[2.5rem] leading-[1.05] font-medium tracking-[-0.015em] text-balance sm:text-5xl xl:text-[4.25rem]">
            {lead}
            {accent && (
              <>
                {stacked ? <br /> : " "}
                <span className="font-accent text-[1.08em] font-medium text-gold italic">{accent}</span>
              </>
            )}
          </h1>
          {sub && <p className="animate-rise-delay max-w-[36rem] text-[0.9375rem] leading-[1.5] text-sandstone xl:text-base">{sub}</p>}
          {children && <div className="animate-rise-delay mt-4 flex w-full flex-col items-center gap-4 xl:mt-5">{children}</div>}
        </div>
      </div>
    </section>
  );
}

/** Holds the booking panel: under the hero on phones, pulled up over its lower edge from 1024px. */
export function HeroBooking({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 bg-char sm:bg-transparent sm:px-5 sm:pt-6 lg:-mt-[10.6875rem] lg:pt-0">
      <div className="mx-auto w-full max-w-[69.0625rem]">{children}</div>
    </div>
  );
}
