import Image from "next/image";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { buttonClassName } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";

type CardCopy = Dictionary["site"]["tours"]["card"];
type Tour = Dictionary["site"]["tours"]["national"]["items"][number];

function mailto(subject: string) {
  return `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(subject)}`;
}

/** A tour: photo with its duration pill, title, italic tagline, description, and "Tailored Quote" with Enquire. */
export function TourCard({ tour, copy }: { tour: Tour; copy: CardCopy }) {
  return (
    <article className="flex flex-col rounded-[1.25rem] bg-white p-4 shadow-[0_4px_16px_rgba(18,17,16,0.04)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(18,17,16,0.1)]">
      <div className="relative aspect-[393/236] overflow-hidden rounded-[0.875rem] bg-hairline">
        <Image
          src={`/media/v2/tours/${tour.image}.jpg`}
          alt=""
          fill
          sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-amber-text px-3 py-1.5 text-[0.8125rem] leading-none font-semibold text-white">
          {tour.duration}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-3 pt-6 pb-3">
        <h3 className="text-xl leading-[1.25] font-medium text-char">{tour.title}</h3>
        <p className="mt-2 font-display text-lg leading-[1.25] text-amber-text italic xl:text-xl">{tour.tagline}</p>
        <p className="mt-5 text-[0.9375rem] leading-[1.55] text-stone-text">{tour.body}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-8">
          <p className="flex flex-col gap-1">
            <span className="text-[0.9375rem] font-semibold text-char">{copy.tailored}</span>
            <span className="text-sm text-ash">{copy.onRequest}</span>
          </p>
          <a href={mailto(copy.enquirySubject.replace("{tour}", tour.title))} className={buttonClassName({}, "shrink-0")}>
            {copy.enquire}
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </a>
        </div>
      </div>
    </article>
  );
}

/** The ink card that opens every tour list: "Dreaming of something different? Tell us". */
export function DreamCard({ copy, image, className }: { copy: CardCopy; image: string; className?: string }) {
  return (
    <article className={cn("flex flex-col overflow-hidden rounded-[1.25rem] bg-char p-4 text-white", className)}>
      <div className="relative aspect-[393/236] overflow-hidden rounded-[0.875rem]">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 28vw, 90vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-char" />
      </div>
      <div className="mt-auto flex flex-col gap-4 px-3 pt-16 pb-3">
        <h3 className="font-display text-[1.75rem] leading-[1.15] font-medium xl:text-[2rem]">
          {copy.dreamLead} <span className="font-accent text-[1.08em] text-gold italic">{copy.dreamAccent}</span> {copy.dreamTail}
        </h3>
        <p className="text-[0.9375rem] leading-[1.55] text-[#e8e1d6]">{copy.dreamBody}</p>
        <a href={mailto(copy.planSubject)} className={buttonClassName({}, "mt-2 w-fit")}>
          {copy.dreamCta}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
      </div>
    </article>
  );
}
