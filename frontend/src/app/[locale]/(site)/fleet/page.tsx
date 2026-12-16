import { Briefcase, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { FaqSection } from "@/components/marketing/faq-section";
import { SectionHeader } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import { ANCHORS } from "@/config/navigation";
import { FLEET_VEHICLES } from "@/domain/booking";
import { bookHref } from "@/features/booking";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.fleet.meta, "/fleet");
}

const IMAGES = ["/media/v2/fleet/business-class.jpg", "/media/v2/fleet/luxury-class.jpg", "/media/v2/fleet/business-van.jpg"];

/** Our Fleet: Business Class, Luxury Class and Business Van, then fleet questions. */
export default async function FleetPage() {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  const copy = t.site.fleet;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero image="/media/v2/fleet/hero.jpg" imageAlt={copy.hero.imageAlt} lead={copy.hero.lead} accent={copy.hero.accent} sub={copy.hero.sub} />

      <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-8 xl:gap-12">
          <SectionHeader label={copy.classes.label} lead={copy.classes.title} />
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {copy.classes.items.map((vehicle, index) => (
              <li key={vehicle.name}>
                <article className="group flex h-full flex-col rounded-[1.25rem] bg-white p-4 shadow-[0_4px_16px_rgba(18,17,16,0.04)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(18,17,16,0.1)]">
                  <div className="relative aspect-[381/243] overflow-hidden rounded-[0.875rem] bg-hairline">
                    <Image src={IMAGES[index % IMAGES.length]} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 px-2 pt-5 pb-2">
                    <h3 className="font-display text-2xl leading-[1.2] font-medium text-char">{vehicle.name}</h3>
                    <p className="text-sm font-semibold text-amber-text">{vehicle.models}</p>
                    <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-stone-text">
                      <span className="flex items-center gap-1.5">
                        <UserRound aria-hidden="true" className="size-4 text-copper" strokeWidth={1.5} />
                        {vehicle.passengers}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Briefcase aria-hidden="true" className="size-4 text-copper" strokeWidth={1.5} />
                        {vehicle.luggage}
                      </span>
                    </p>
                    <p className="mt-2 text-[0.9375rem] leading-[1.55] text-stone-text">{vehicle.copy}</p>
                    <Link
                      href={bookHref(locale, { vehicle: FLEET_VEHICLES[index] })}
                      className="mt-auto inline-flex w-fit items-center gap-2 pt-4 text-[0.9375rem] font-semibold text-amber-text hover:text-char"
                    >
                      {copy.classes.book}
                      <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection copy={t.site.faq} accent={copy.faqAccent} items={copy.faq} contactHref={`#${ANCHORS.contact}`} />
    </main>
  );
}
