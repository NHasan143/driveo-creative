import { CalendarCheck, CarFront, CircleCheckBig, MessageSquareText, UserCheck } from "lucide-react";
import type { Metadata } from "next";
import { IconCard, Photo } from "@/components/marketing/cards";
import { Lede, SectionHeader } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.about.meta, "/about");
}

const STEP_ICONS = [CalendarCheck, UserCheck, MessageSquareText, CarFront, CircleCheckBig];

/** About Us: the story, the promise, and how a journey works from booking to arrival. */
export default async function AboutPage() {
  const t = await getDictionary(await getLocale());
  const copy = t.site.about;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero image="/media/v2/about/hero.jpg" imageAlt={copy.hero.imageAlt} lead={copy.hero.lead} accent={copy.hero.accent} sub={copy.hero.sub} />

      <section className="bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20">
          <div className="flex flex-col gap-6 lg:flex-1">
            <SectionHeader label={copy.story.label} lead={copy.story.lead} accent={copy.story.accent} stacked />
            {copy.story.body.map((paragraph) => (
              <Lede key={paragraph}>{paragraph}</Lede>
            ))}
          </div>
          <Photo src="/media/v2/about/story.jpg" alt={copy.story.imageAlt} className="aspect-[566/394] lg:w-[43%] lg:shrink-0" sizes="(min-width: 1024px) 43vw, 100vw" />
        </div>
      </section>

      <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-8 xl:gap-12">
          <SectionHeader label={copy.promise.label} lead={copy.promise.lead} accent={copy.promise.accent} stacked />
          <ul className="grid gap-4 md:grid-cols-3 xl:gap-6">
            {copy.promise.items.map((item, index) => (
              <li key={item.title} className="flex">
                <IconCard item={item} marker={String(index + 1)} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 xl:gap-16">
          <SectionHeader label={copy.how.label} lead={copy.how.lead} accent={copy.how.accent} stacked />
          <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            <span aria-hidden="true" className="absolute top-4 right-[10%] left-[10%] hidden h-px border-t border-dashed border-tag-border lg:block" />
            {copy.how.steps.map((step, index) => {
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              return (
                <li key={step.title} className="relative flex flex-col items-center gap-3 text-center">
                  <span className="grid size-8 place-items-center rounded-full bg-gold text-sm font-bold text-char">{index + 1}</span>
                  <Icon aria-hidden="true" className="mt-4 size-6 text-copper" strokeWidth={1.5} />
                  <h3 className="font-display text-lg leading-[1.2] font-semibold text-char">{step.title}</h3>
                  <p className="max-w-[12rem] text-sm leading-[1.5] text-stone-text">{step.copy}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </main>
  );
}
