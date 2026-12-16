"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { Heading, SectionLabel } from "@/components/marketing/heading";
import { RailArrows } from "@/components/marketing/rail-arrows";
import { buttonClassName } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";

interface ServicesShowcaseProps {
  copy: Dictionary["site"]["home"]["service"];
  labels: { previous: string; next: string };
  /** One link per card, in order. */
  hrefs: string[];
}

const IMAGES = ["/media/v2/home/service-tours.jpg", "/media/v2/home/service-airport.jpg", "/media/v2/home/service-hourly.jpg"];
/* The cards sit at slightly different heights on desktop, as designed. */
const OFFSETS = ["lg:mt-0", "lg:mt-[2.6875rem]", "lg:-mt-[0.1875rem]"];

/**
 * "Our Service": three numbered cards. The selected card turns ink with its
 * description and button; the others show a photo, title and a round arrow.
 * Hovering (or the arrows) changes the selection; phones show one card at a time.
 */
export function ServicesShowcase({ copy, labels, hrefs }: ServicesShowcaseProps) {
  const [active, setActive] = useState(0);
  const last = copy.items.length - 1;

  return (
    <section className="bg-sand-grain py-14 xl:py-[4.6875rem]">
      <div className="site-shell flex flex-col gap-10 xl:gap-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-3">
            <SectionLabel className="normal-case">{copy.label}</SectionLabel>
            <Heading lead={copy.lead} accent={copy.accent} stacked />
          </div>
          <p className="text-[0.9375rem] leading-[1.6] text-stone-text lg:max-w-[33rem] lg:pb-3 xl:text-base">{copy.body}</p>
        </div>

        <ul className="flex flex-col gap-3 border-t border-tag-border pt-6 text-sm font-semibold text-stone-text uppercase sm:flex-row sm:gap-0 lg:pt-8 [&>li]:sm:flex-1">
          {copy.stats.map((stat) => (
            <li key={stat}>{stat}</li>
          ))}
        </ul>

        <div className="grid lg:grid-cols-3 lg:items-start lg:gap-6">
          {copy.items.map((item, index) => {
            const selected = index === active;
            return (
              <article
                key={item.label}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                className={cn("relative pt-8 lg:pt-11", OFFSETS[index], !selected && "hidden lg:block")}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute end-6 top-0 font-display text-[4.5rem] leading-none font-semibold text-[#e0d5c4] lg:text-[5.5rem]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div
                  className={cn(
                    "relative overflow-hidden rounded-[1.25rem] transition-colors duration-500",
                    selected ? "bg-char" : "bg-transparent",
                  )}
                >
                  <div className={cn("relative overflow-hidden rounded-[1.25rem] transition-[aspect-ratio] duration-500", selected ? "aspect-[425/300]" : "aspect-[425/326]")}>
                    <Image src={IMAGES[index]} alt={item.alt} fill sizes="(min-width: 1024px) 30vw, 90vw" className="object-cover" />
                    {selected && <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-char" />}
                  </div>
                  <div className={cn("flex flex-col gap-3", selected ? "px-6 pt-1 pb-7" : "pt-5")}>
                    <p className={cn("text-[0.9375rem] font-medium", selected ? "text-[#f6e3c5]" : "text-amber-text")}>{item.label}</p>
                    <h3 className={cn("flex items-center gap-3 font-display text-2xl leading-[1.15] font-medium", selected ? "text-white" : "text-char")}>
                      {item.title}
                      {!selected && (
                        <Link
                          href={hrefs[index]}
                          aria-label={item.cta}
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-text text-white transition-transform hover:translate-x-0.5"
                        >
                          <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
                        </Link>
                      )}
                    </h3>
                    <p className={cn("text-[0.9375rem] leading-[1.55]", selected ? "text-[#e8e1d6]" : "text-stone-text")}>{item.copy}</p>
                    {selected && (
                      <Link href={hrefs[index]} className={buttonClassName({}, "mt-3 w-fit")}>
                        {item.cta}
                        <ArrowRightIcon className="rtl:-scale-x-100" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <RailArrows
          labels={labels}
          className="justify-center"
          canPrevious={active > 0}
          canNext={active < last}
          onPrevious={() => setActive(active - 1)}
          onNext={() => setActive(active + 1)}
        />
      </div>
    </section>
  );
}
