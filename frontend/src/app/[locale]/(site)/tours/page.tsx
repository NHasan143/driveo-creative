import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { IconCard, Photo } from "@/components/marketing/cards";
import { FaqSection } from "@/components/marketing/faq-section";
import { GalleryStrip } from "@/components/marketing/gallery-strip";
import { Heading, Lede, SectionHeader, SectionLabel } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import { buttonClassName } from "@/components/ui/button";
import { ANCHORS } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { StepsBand } from "@/features/services/service-sections";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.tours.meta, "/tours");
}

const STEP_IMAGES = ["/media/v2/tours/step-1.jpg", "/media/v2/tours/step-2.jpg", "/media/v2/tours/step-3.jpg", "/media/v2/tours/step-4.jpg"];
const WHY_ICONS = ["route", "door", "luggage", "users", "usercheck", "drink"];
const GALLERY = ["/media/v2/tours/gallery-1.jpg", "/media/v2/tours/gallery-2.jpg", "/media/v2/tours/gallery-3.jpg", "/media/v2/tours/gallery-4.jpg", "/media/v2/tours/gallery-5.jpg"];

/** Chauffeur Tours: the hub for National and International tours and made-to-measure journeys. */
export default async function ToursPage() {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  const copy = t.site.tours;
  const national = localePath(locale, "/tours/national");
  const international = localePath(locale, "/tours/international");
  const plan = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(copy.card.planSubject)}`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero size="service" image="/media/v2/tours/hero.jpg" imageAlt={copy.hero.imageAlt} lead={copy.hero.lead} accent={copy.hero.accent} sub={copy.hero.sub}>
        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4">
          <Link href={national} className={buttonClassName({}, "w-full sm:w-auto")}>
            {copy.hero.national}
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </Link>
          <Link href={international} className={buttonClassName({ variant: "ghost" }, "w-full sm:w-auto")}>
            {copy.hero.international}
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </Link>
          <a href="#design" className="inline-flex min-h-11 items-center gap-2 px-2 text-[0.9375rem] font-semibold text-white hover:opacity-80">
            {copy.hero.own}
            <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
          </a>
        </div>
      </PageHero>

      <section className="bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20">
          <div className="flex min-w-0 flex-col gap-6 lg:flex-1">
            <SectionHeader label={copy.journey.label} lead={copy.journey.title} />
            {copy.journey.body.map((paragraph) => (
              <Lede key={paragraph}>{paragraph}</Lede>
            ))}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href={national} className={buttonClassName({}, "w-full sm:w-auto")}>
                {copy.hero.national}
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Link>
              <Link href={international} className={buttonClassName({ variant: "secondary" }, "w-full sm:w-auto")}>
                {copy.hero.international}
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
          <Photo src="/media/v2/tours/journey.jpg" alt={copy.journey.imageAlt} className="aspect-[541/488] lg:w-[41%] lg:shrink-0" sizes="(min-width: 1024px) 41vw, 100vw" />
        </div>
      </section>

      <StepsBand label={copy.steps.label} title={copy.steps.title} items={copy.steps.items} images={STEP_IMAGES} />

      <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-8 xl:gap-12">
          <SectionHeader label={copy.why.label} lead={copy.why.title} headingClassName="max-w-[44rem]" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {copy.why.items.map((item, index) => (
              <li key={item.title} className="flex">
                <IconCard item={item} iconSrc={`/media/v2/icons/${WHY_ICONS[index % WHY_ICONS.length]}.svg`} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="design" className="scroll-mt-24 overflow-hidden bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col items-center gap-8 xl:gap-10">
          <div className="flex max-w-[44rem] flex-col items-center gap-4 text-center">
            <SectionLabel>{copy.design.label}</SectionLabel>
            <Heading lead={copy.design.lead} accent={copy.design.accent} accentStyle="plain" stacked />
            <Lede>{copy.design.body}</Lede>
          </div>
          <div className="w-full">
            <GalleryStrip images={GALLERY} labels={t.site.carousel} />
          </div>
          <a href={plan} className={buttonClassName()}>
            {copy.design.cta}
            <ArrowRightIcon className="rtl:-scale-x-100" />
          </a>
        </div>
      </section>

      <FaqSection copy={t.site.faq} accent={copy.faqAccent} items={copy.faq} contactHref={`#${ANCHORS.contact}`} />
    </main>
  );
}
