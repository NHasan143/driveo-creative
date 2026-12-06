import { ArrowDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { HeroBooking } from "@/components/marketing/page-hero";
import { buttonClassName } from "@/components/ui/button";
import { BookingBar } from "@/features/booking";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

interface HeroSectionProps {
  locale: Locale;
  hero: Dictionary["site"]["home"]["hero"];
  booking: Dictionary["site"]["booking"];
}

/** Full-bleed photograph under the transparent header, the headline and its two calls to action, then the booking panel over its lower edge. */
export function HeroSection({ locale, hero, booking }: HeroSectionProps) {
  return (
    <>
      <section id="top" className="relative isolate flex min-h-[32rem] items-center overflow-hidden bg-char text-white lg:h-[50.625rem] lg:items-start">
        <Image src="/media/v2/home/hero.jpg" alt={hero.imageAlt} fill priority sizes="100vw" className="-z-20 object-cover object-[30%_center] lg:object-center" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.2)_30%,rgba(18,17,16,0.55)_75%,var(--char)_100%)] lg:bg-[linear-gradient(90deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.15)_55%,rgba(0,0,0,0)_100%),linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0)_30%)]"
        />
        <div className="site-shell flex flex-col items-center gap-4 pt-[calc(var(--header-height)+5rem)] pb-10 text-center lg:items-start lg:pt-[11rem] lg:text-start">
          <h1 className="animate-rise font-display text-[2.375rem] leading-[1.05] font-medium tracking-[-0.02em] sm:text-6xl xl:text-[5.125rem]">
            {hero.lead}
            <br />
            <span className="font-accent text-[1.06em] text-gold italic">{hero.accent}</span>
          </h1>
          <p className="animate-rise-delay max-w-[34rem] text-[0.9375rem] leading-[1.45] text-white xl:text-lg">{hero.sub}</p>
          <div className="animate-rise-delay mt-4 flex w-full flex-col items-center gap-6 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-7">
            <Link href={localePath(locale, "/tours")} className={buttonClassName({ size: "lg" }, "w-full sm:w-auto")}>
              {hero.ctaTours}
              <ArrowRightIcon className="rtl:-scale-x-100" />
            </Link>
            <a
              href="#booking"
              className="inline-flex items-center gap-2 border-b border-current pb-1 text-base font-medium text-white transition-opacity hover:opacity-80"
            >
              {hero.ctaTransfer}
              <ArrowDown aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </section>
      <div id="booking" className="scroll-mt-24">
        <HeroBooking>
          <BookingBar locale={locale} labels={booking} />
        </HeroBooking>
      </div>
    </>
  );
}
