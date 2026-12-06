import { BadgeCheck, CalendarSync, FileText, Headset, LockKeyhole, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import { ArrowRightIcon, CheckIcon } from "@/components/icons/design-icons";
import { IconCard } from "@/components/marketing/cards";
import { Heading, SectionHeader } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import { buttonClassName } from "@/components/ui/button";
import { EnquiryForm } from "@/features/business/enquiry-form";
import { ImageCardBand } from "@/features/services/service-sections";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { getSiteCities, getSiteServices } from "@/lib/content/site-services";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.business.meta, "/business");
}

const WAY_IMAGES = ["/media/v2/business/corporate.jpg", "/media/v2/business/agencies.jpg", "/media/v2/business/partnerships.jpg"];
const WHY_ICONS = [BadgeCheck, ReceiptText, CalendarSync, Headset, FileText, LockKeyhole];

/** For Business: corporate travel, the three ways to partner, why companies choose Driveo, and the account enquiry. */
export default async function BusinessPage() {
  const locale = await getLocale();
  const [t, cities, services] = await Promise.all([getDictionary(locale), getSiteCities(locale), getSiteServices(locale)]);
  const copy = t.site.business;
  const [workWithUs, whyDriveo, companyAccount] = t.site.nav.businessMenu.map((item) => item.hash);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero size="tall" stacked image="/media/v2/business/hero.jpg" imageAlt={copy.hero.imageAlt} lead={copy.hero.lead} accent={copy.hero.accent} sub={copy.hero.sub}>
        <a href={`#${companyAccount}`} className={buttonClassName()}>
          {copy.hero.cta}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-sandstone xl:mt-10">
          {copy.hero.checks.map((check) => (
            <li key={check} className="flex items-center gap-1.5">
              <CheckIcon aria-hidden="true" className="size-3.5 text-white" />
              {check}
            </li>
          ))}
        </ul>
      </PageHero>

      <ImageCardBand
        id={workWithUs}
        tone="white"
        columns={3}
        label={copy.ways.label}
        title={copy.ways.title}
        items={copy.ways.items.map((item, index) => ({ ...item, image: WAY_IMAGES[index % WAY_IMAGES.length] }))}
      />

      <section id={whyDriveo} className="scroll-mt-24 bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-8 xl:gap-12">
          <SectionHeader label={copy.why.label} lead={copy.why.title} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {copy.why.items.map((item, index) => (
              <li key={item.title} className="flex">
                <IconCard item={item} icon={WHY_ICONS[index % WHY_ICONS.length]} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={companyAccount} className="scroll-mt-24 bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col items-center gap-8 xl:gap-10">
          <Heading lead={copy.enquiry.title} className="text-center" />
          <EnquiryForm
            copy={copy.enquiry}
            cities={cities.map((city) => city.name)}
            services={services.map((service) => service.title)}
          />
        </div>
      </section>
    </main>
  );
}
