import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClockLargeIcon, HandshakeIcon, ShieldCheckIcon, SketchLogoIcon } from "@/components/icons/design-icons";
import { IconCard } from "@/components/marketing/cards";
import { CtaSection } from "@/components/marketing/cta-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { SectionHeader } from "@/components/marketing/heading";
import { HeroBooking, PageHero } from "@/components/marketing/page-hero";
import { ReviewsSection } from "@/components/marketing/reviews-section";
import { ANCHORS } from "@/config/navigation";
import { serviceStepImages } from "@/config/services";
import { BookingBar } from "@/features/booking";
import { AirportAbout, AirportsBand, ImageCardBand, RoutesTable, SplitIntro, StepsBand } from "@/features/services/service-sections";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { getSiteServices, type SiteService } from "@/lib/content/site-services";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { splitTitle } from "@/lib/split-title";

type Props = PageProps<"/[locale]/services/[service]">;
type Dictionary = Awaited<ReturnType<typeof getDictionary>>;

const VALUE_ICONS = [ShieldCheckIcon, ClockLargeIcon, SketchLogoIcon, HandshakeIcon];
const HOURLY_OCCASIONS = [
  "/media/v2/hourly/occasion-business.jpg",
  "/media/v2/hourly/occasion-events.jpg",
  "/media/v2/hourly/occasion-sightseeing.jpg",
  "/media/v2/hourly/occasion-shopping.jpg",
];
const AIRPORT_STEPS = ["/media/v2/airport/step-1.jpg", "/media/v2/airport/step-2.jpg", "/media/v2/airport/step-3.jpg", "/media/v2/airport/step-4.jpg"];

/** Published services are prerendered; one added later renders on its first visit. */
export async function generateStaticParams() {
  const services = await getSiteServices("en");
  return services.map((service) => ({ service: service.slug }));
}

async function resolveService(params: Props["params"]) {
  const [{ service: slug }, locale] = await Promise.all([params, getLocale()]);
  const services = await getSiteServices(locale);
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  return { service, locale };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service, locale } = await resolveService(params);
  return buildPageMetadata(locale, { title: service.seoTitle, description: service.seoDescription }, service.path);
}

/**
 * Every published service is prerendered (generateStaticParams), so the page is
 * complete static HTML. Reading `params` makes Next.js flag client navigations
 * here as "not instant"; we accept that rather than wrapping the page in
 * <Suspense>, which would ship a placeholder and reveal the content only after
 * JavaScript runs.
 */
export const instant = false;

/** The service's own sections: Airport Transfers, Hourly hire and City to City follow their V2 designs; other services a shared layout. */
function ServiceBody({ service, t }: { service: SiteService; t: Dictionary }) {
  const copy = t.site.services;

  if (service.bookingType === "airport_transfer") {
    const airport = copy.airport;
    return (
      <>
        <AirportAbout copy={airport.about} benefitsTitle={airport.about.benefitsTitle} />
        <AirportsBand copy={airport.airports} />
        <StepsBand label={airport.steps.label} title={airport.steps.title} items={airport.steps.items} images={AIRPORT_STEPS} />
      </>
    );
  }

  if (service.bookingType === "hourly_hire") {
    const hourly = copy.hourly;
    return (
      <>
        <SplitIntro
          label={hourly.intro.label}
          title={hourly.intro.title}
          body={hourly.intro.body}
          benefitsTitle={copy.benefitsTitle}
          benefits={hourly.intro.benefits}
          image="/media/v2/hourly/intro.jpg"
          imageAlt={hourly.intro.imageAlt}
        />
        <ImageCardBand
          label={hourly.occasions.label}
          title={hourly.occasions.title}
          items={hourly.occasions.items.map((item, index) => ({ ...item, image: HOURLY_OCCASIONS[index % HOURLY_OCCASIONS.length] }))}
        />
      </>
    );
  }

  if (service.bookingType === "point_to_point") {
    const city = copy.city;
    return (
      <>
        <SplitIntro
          label={city.intro.label}
          title={city.intro.title}
          body={city.intro.body}
          benefitsTitle={copy.benefitsTitle}
          benefits={city.intro.benefits}
          image="/media/v2/city/intro.jpg"
          imageAlt={city.intro.imageAlt}
        />
        <RoutesTable copy={city.routes} />
      </>
    );
  }

  // Services added in the content admin: their own copy and photographs.
  return (
    <>
      {(service.overviewTitle || service.overviewBody) && (
        <SplitIntro
          label={service.label || service.title}
          title={service.overviewTitle}
          body={service.overviewBody}
          benefitsTitle={copy.benefitsTitle}
          benefits={service.included.map((line) => {
            const [label, ...rest] = line.split(":");
            return rest.length ? { label: label.trim(), text: rest.join(":").trim() } : { label: line, text: "" };
          })}
          image={service.overviewImage}
          imageAlt=""
        />
      )}
      {service.steps.length > 0 && (
        <StepsBand
          tone="sand"
          label={copy.airport.steps.label}
          title={copy.airport.steps.title}
          items={service.steps}
          images={serviceStepImages}
        />
      )}
      {service.features.length > 0 && (
        <section className="bg-white py-14 xl:py-[4.375rem]">
          <div className="site-shell flex flex-col gap-8 xl:gap-12">
            <SectionHeader label={service.title} lead={copy.benefitsTitle} />
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
              {service.features.map((feature, index) => (
                <li key={feature.title} className="flex">
                  <IconCard icon={VALUE_ICONS[index % VALUE_ICONS.length]} item={feature} className="w-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

const HEROES = {
  airport_transfer: "/media/v2/airport/hero.jpg",
  hourly_hire: "/media/v2/hourly/hero.jpg",
  point_to_point: "/media/v2/city/hero.jpg",
} as const;

export default async function ServiceDetailPage({ params }: Props) {
  const { service, locale } = await resolveService(params);
  const t = await getDictionary(locale);
  const copy = t.site.services;

  const designed =
    service.bookingType === "airport_transfer"
      ? copy.airport
      : service.bookingType === "hourly_hire"
        ? copy.hourly
        : service.bookingType === "point_to_point"
          ? copy.city
          : null;
  const [lead, accent] = designed ? [designed.hero.lead, designed.hero.accent] : splitTitle(service.headline);
  const heroImage =
    service.bookingType && service.bookingType in HEROES ? HEROES[service.bookingType as keyof typeof HEROES] : service.heroImage;
  const contactHref = `#${ANCHORS.contact}`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero
        size="service"
        withBooking
        stacked={service.bookingType === "airport_transfer"}
        image={heroImage}
        imageAlt={designed?.hero.imageAlt ?? ""}
        lead={lead}
        accent={accent}
        sub={designed ? designed.hero.sub : service.summary}
      />
      <HeroBooking>
        <BookingBar locale={locale} labels={t.site.booking} service={service.bookingType} />
      </HeroBooking>

      <ServiceBody service={service} t={t} />

      {designed ? (
        <FaqSection copy={t.site.faq} accent={designed.faqAccent} items={designed.faq} contactHref={contactHref} />
      ) : (
        <>
          <ReviewsSection copy={t.site.reviews} labels={t.site.carousel} />
          <CtaSection locale={locale} copy={t.site.cta} />
        </>
      )}
    </main>
  );
}
