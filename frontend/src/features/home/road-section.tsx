"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { Heading, Lede, SectionLabel } from "@/components/marketing/heading";
import { RailArrows } from "@/components/marketing/rail-arrows";
import { buttonClassName } from "@/components/ui/button";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";

const MAIN = "/media/v2/home/open-road.jpg";
const GALLERY = ["/media/v2/home/road-1.jpg", "/media/v2/home/road-2.jpg", "/media/v2/home/road-3.jpg", "/media/v2/home/road-4.jpg", "/media/v2/home/road-5.jpg"];

interface RoadSectionProps {
  locale: Locale;
  copy: Dictionary["site"]["home"]["road"];
  labels: { previous: string; next: string };
}

/** "The open road, reimagined": copy and tour links beside a large photo; the thumbnails below swap it. */
export function RoadSection({ locale, copy, labels }: RoadSectionProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const main = selected === null ? MAIN : GALLERY[selected];

  function choose(index: number) {
    const next = (index + GALLERY.length) % GALLERY.length;
    setSelected(next);
    const strip = stripRef.current;
    const thumb = strip?.children[next] as HTMLElement | undefined;
    thumb?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }

  return (
    <section className="overflow-hidden bg-sand-grain py-14 xl:py-[4.375rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex min-w-0 flex-col gap-5 lg:flex-1">
            <div className="flex flex-col gap-3">
              <SectionLabel>{copy.label}</SectionLabel>
              <Heading lead={copy.lead} accent={copy.accent} stacked />
            </div>
            <Lede className="mt-2 max-w-[38rem]">{copy.body}</Lede>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href={localePath(locale, "/tours/national")} className={buttonClassName({}, "w-full sm:w-auto")}>
                {copy.national}
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Link>
              <Link href={localePath(locale, "/tours/international")} className={buttonClassName({ variant: "secondary" }, "w-full sm:w-auto")}>
                {copy.international}
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
          <div className="relative aspect-[350/280] overflow-hidden rounded-[1.25rem] bg-hairline lg:aspect-[648/530] lg:w-[47%] lg:shrink-0">
            <Image key={main} src={main} alt={selected === null ? copy.imageAlt : copy.galleryAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="animate-[fade_0.5s_ease-out] object-cover" />
          </div>
        </div>

        <div className="relative">
          <div ref={stripRef} className="no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 md:-mx-8 md:px-8 lg:mx-0 lg:gap-3 lg:px-0">
            {GALLERY.map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`${copy.galleryAlt} ${index + 1}`}
                aria-pressed={selected === index}
                onClick={() => setSelected(selected === index ? null : index)}
                className={cn(
                  "relative aspect-[254/190] w-[6.375rem] shrink-0 snap-start overflow-hidden rounded-lg border-2 transition-[border-color,opacity] lg:w-auto lg:flex-1 lg:rounded-xl",
                  selected === index ? "border-gold-deep" : "border-transparent hover:opacity-85",
                )}
              >
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 18vw, 102px" className="object-cover" />
              </button>
            ))}
          </div>
          <RailArrows
            labels={labels}
            canPrevious
            canNext
            onPrevious={() => choose((selected ?? 0) - 1)}
            onNext={() => choose((selected ?? -1) + 1)}
            className="pointer-events-none absolute inset-x-[-1.5rem] top-1/2 hidden -translate-y-1/2 justify-between lg:flex [&>button]:pointer-events-auto"
          />
        </div>
      </div>
    </section>
  );
}
