"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { CaretDownIcon } from "@/components/icons/design-icons";
import { ANCHORS } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { SectionHeader } from "./heading";

export interface FaqEntry {
  q: string;
  a: string;
}

export interface FaqCopy {
  label: string;
  lead: string;
  clarityTitle: string;
  clarityBody: string;
  contact: string;
}

interface FaqSectionProps {
  copy: FaqCopy;
  /** The muted second half of the title, e.g. "About Airport Transfers?". */
  accent: string;
  items: FaqEntry[];
  contactHref: string;
  className?: string;
}

const FACES = [
  "/media/site/people/faq-1.jpg",
  "/media/site/people/faq-2.jpg",
  "/media/site/people/faq-3.jpg",
  "/media/site/people/faq-4.jpg",
];

/** "Questions About …?": accordion on the right, the "Need more clarity?" card on the left. The second answer starts open. */
export function FaqSection({ copy, accent, items, contactHref, className }: FaqSectionProps) {
  const [open, setOpen] = useState<number | null>(items.length > 1 ? 1 : 0);
  const baseId = useId();

  return (
    <section id={ANCHORS.faq} className={cn("scroll-mt-24 bg-white py-14 xl:py-[4.375rem]", className)}>
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={copy.label} lead={copy.lead} accent={accent} accentStyle="muted" />

        <div className="flex flex-col-reverse gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[21.125rem] flex-col items-start gap-4">
            <div className="flex items-center" aria-hidden="true">
              {FACES.map((src) => (
                <Image
                  key={src}
                  src={src}
                  alt=""
                  width={52}
                  height={52}
                  className="-me-3 size-[3.25rem] rounded-full border-[1.4px] border-white object-cover object-top last:me-0"
                />
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="font-display text-xl leading-[1.2] font-semibold text-char">{copy.clarityTitle}</h3>
              <p className="text-[0.9375rem] leading-[1.6] text-stone-text">{copy.clarityBody}</p>
            </div>
            <Link
              href={contactHref}
              className="inline-flex min-h-11 items-center rounded-full bg-char px-8 text-[0.9375rem] leading-[1.2] font-semibold text-white transition-colors hover:bg-[#2a251e]"
            >
              {copy.contact}
            </Link>
          </div>

          <ul className="w-full lg:max-w-[42.5625rem]">
            {items.map((item, index) => {
              const expanded = open === index;
              const buttonId = `${baseId}-q${index}`;
              const panelId = `${baseId}-a${index}`;
              return (
                <li key={item.q} className="border-b border-line">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => setOpen(expanded ? null : index)}
                      className="flex w-full items-center justify-between gap-6 py-4 text-start"
                    >
                      <span className={cn("text-base leading-[1.5] font-medium xl:text-lg", expanded ? "text-char" : "text-stone-text")}>
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full border transition-colors",
                          expanded ? "border-char bg-char text-white" : "border-line-warm text-char",
                        )}
                      >
                        <CaretDownIcon className={cn("size-4 transition-transform duration-200", expanded && "rotate-180")} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 ease-out",
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="-mt-1 max-w-[30.1875rem] pb-4 text-[0.9375rem] leading-[1.6] text-stone-text">{item.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
