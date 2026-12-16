import Image from "next/image";
import Link from "next/link";
import { AsteriskIcon } from "@/components/icons/design-icons";
import { buttonClassName } from "@/components/ui/button";
import { bookHref } from "@/features/booking/book-link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";

function Chip({ children, className }: { children: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute flex items-center gap-2.5 rounded-xl border border-white/15 bg-[rgba(18,17,16,0.55)] px-4 py-3 text-xs font-semibold whitespace-nowrap text-white backdrop-blur-md xl:text-[0.8125rem]",
        className,
      )}
    >
      <span className="grid size-6 place-items-center rounded-full bg-white text-gold">
        <AsteriskIcon className="size-4" />
      </span>
      {children}
    </span>
  );
}

/** "Ready when you are.": forest backdrop, the two calls to action and the smiling rider with two floating chips. */
export function CtaSection({ locale, copy }: { locale: Locale; copy: Dictionary["site"]["cta"] }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#1c2a1d] text-white">
      <Image src="/media/v2/home/cta-backdrop.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover" />
      <div className="site-shell flex flex-col gap-10 pt-12 lg:min-h-[33.5rem] lg:flex-row lg:items-center lg:justify-between lg:pt-0">
        <div className="flex max-w-[46rem] flex-col gap-4 lg:py-20">
          <h2 className="font-display text-[2.5rem] leading-[1.05] font-medium tracking-[-0.015em] xl:text-[4.5rem]">{copy.title}</h2>
          <p className="text-[0.9375rem] leading-[1.5] text-white/90 xl:text-base">{copy.body}</p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:flex-wrap xl:mt-8">
            <Link href={bookHref(locale)} className={buttonClassName({ variant: "light", size: "lg" }, "w-full text-char sm:w-auto")}>
              {copy.instant}
            </Link>
            <Link href={`${localePath(locale, "/tours")}#design`} className={buttonClassName({ size: "lg" }, "w-full sm:w-auto")}>
              {copy.tour}
            </Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-[600/520] w-full max-w-[22rem] self-end sm:max-w-[28rem] lg:mx-0 lg:mt-14 lg:w-[44%] lg:max-w-[38rem]">
          <Image
            src="/media/v2/home/cta-rider.webp"
            alt={copy.imageAlt}
            fill
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="object-contain object-bottom"
          />
          <Chip className="top-[6%] -right-1 sm:right-0 lg:top-[8%] lg:right-[-4%]">{copy.needRide}</Chip>
          <Chip className="bottom-[10%] left-0 sm:left-[-4%] lg:bottom-[24%] lg:left-[-18%]">{copy.onTrack}</Chip>
        </div>
      </div>
    </section>
  );
}

/** "Now travelling in London · Paris · Dubai · and across …". */
export function TravellingStrip({ copy }: { copy: Dictionary["site"]["travelling"] }) {
  return (
    <section className="bg-white py-12 text-center xl:pt-24 xl:pb-[4.375rem]">
      <div className="site-shell flex flex-col items-center gap-4">
        <h2 className="font-display text-[2rem] leading-[1.1] font-medium tracking-[-0.015em] text-char xl:text-[3.25rem]">{copy.title}</h2>
        <p className="max-w-[48rem] text-[0.9375rem] leading-[1.5] text-stone-text xl:text-2xl">
          {[...copy.places, copy.tail].map((place, index) => (
            <span key={place}>
              {index > 0 && <span aria-hidden="true" className="mx-2 xl:mx-3">·</span>}
              {place}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
