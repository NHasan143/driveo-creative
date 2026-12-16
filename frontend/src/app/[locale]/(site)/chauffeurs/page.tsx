import { CalendarClock, Crown, Headset, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { CheckList, Photo } from "@/components/marketing/cards";
import { Heading, Lede, SectionLabel } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import { buttonClassName } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.chauffeurs.meta, "/chauffeurs");
}

const BENEFIT_ICONS = [Wallet, CalendarClock, Crown, Headset];

/** For chauffeurs: why drive with Driveo, what it takes, and how to apply. */
export default async function ChauffeursPage() {
  const t = await getDictionary(await getLocale());
  const copy = t.site.chauffeurs;
  const apply = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(copy.applySubject)}`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero size="tall" image="/media/v2/chauffeurs/hero.jpg" imageAlt={copy.hero.imageAlt} lead={copy.hero.lead} accent={copy.hero.accent} sub={copy.hero.sub} />

      <section className="bg-white py-14 text-center xl:py-[4.375rem]">
        <div className="site-shell flex flex-col items-center gap-4">
          <Heading lead={copy.intro.title} />
          <Lede className="max-w-[30rem]">{copy.intro.body}</Lede>
        </div>
      </section>

      <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20">
          <Photo src="/media/v2/chauffeurs/app.jpg" alt={copy.benefits.imageAlt} className="aspect-[561/468] lg:w-[42.5%] lg:shrink-0" sizes="(min-width: 1024px) 42vw, 100vw" />
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <SectionLabel>{copy.benefits.label}</SectionLabel>
              <Heading lead={copy.benefits.lead} accent={copy.benefits.accent} accentStyle="plain" stacked />
            </div>
            <ul className="flex flex-col gap-6">
              {copy.benefits.items.map((item, index) => {
                const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
                return (
                  <li key={item.title} className="flex gap-3">
                    <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-copper" strokeWidth={1.5} />
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display text-lg leading-[1.25] font-semibold text-char">{item.title}</h3>
                      <p className="max-w-[26rem] text-[0.9375rem] leading-[1.55] text-stone-text">{item.copy}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
          <div className="flex flex-col gap-8 lg:max-w-[38rem]">
            <div className="flex flex-col gap-3">
              <SectionLabel>{copy.requirements.label}</SectionLabel>
              <Heading lead={copy.requirements.lead} accent={copy.requirements.accent} accentStyle="plain" stacked />
            </div>
            <CheckList items={copy.requirements.items} />
          </div>
          <Photo src="/media/v2/chauffeurs/process.jpg" alt={copy.requirements.imageAlt} className="aspect-[482/562] lg:w-[36.5%] lg:shrink-0" sizes="(min-width: 1024px) 36vw, 100vw" />
        </div>
      </section>

      <section className="bg-white pb-14 xl:pb-[4.375rem]">
        <div className="site-shell flex flex-col-reverse gap-10 lg:flex-row lg:items-center lg:gap-20">
          <Photo src="/media/v2/chauffeurs/requirements.jpg" alt={copy.process.imageAlt} className="aspect-[482/562] lg:w-[36.5%] lg:shrink-0" sizes="(min-width: 1024px) 36vw, 100vw" />
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <SectionLabel>{copy.process.label}</SectionLabel>
              <Heading lead={copy.process.lead} accent={copy.process.accent} accentStyle="plain" stacked />
            </div>
            <CheckList items={copy.process.items} />
            <a href={apply} className={buttonClassName({ variant: "dark" }, "w-fit")}>
              {copy.process.cta}
              <ArrowRightIcon className="rtl:-scale-x-100" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
