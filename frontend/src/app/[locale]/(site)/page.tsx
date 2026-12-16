import type { Metadata } from "next";
import { CtaSection, TravellingStrip } from "@/components/marketing/cta-section";
import { ReviewsSection } from "@/components/marketing/reviews-section";
import { servicePath } from "@/config/services";
import { ExperienceSection } from "@/features/home/experience-section";
import { HeroSection } from "@/features/home/hero-section";
import { RoadSection } from "@/features/home/road-section";
import { ServicesShowcase } from "@/features/home/services-showcase";
import { WhySection } from "@/features/home/why-section";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { LocalBusinessJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getDictionary(locale);
  return buildPageMetadata(locale, meta);
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  const { home } = t.site;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <LocalBusinessJsonLd locale={locale} description={t.meta.description} cityNames={t.cities.names} />
      <HeroSection locale={locale} hero={home.hero} booking={t.site.booking} />
      <TravellingStrip copy={t.site.travelling} />
      <ServicesShowcase
        copy={home.service}
        labels={t.site.carousel}
        hrefs={[
          localePath(locale, "/tours"),
          localePath(locale, servicePath("airport_transfer")),
          localePath(locale, servicePath("hourly_hire")),
        ]}
      />
      <WhySection copy={home.why} />
      <ExperienceSection copy={home.experience} />
      <RoadSection locale={locale} copy={home.road} labels={t.site.carousel} />
      <ReviewsSection copy={t.site.reviews} labels={t.site.carousel} />
      <CtaSection locale={locale} copy={t.site.cta} />
    </main>
  );
}
