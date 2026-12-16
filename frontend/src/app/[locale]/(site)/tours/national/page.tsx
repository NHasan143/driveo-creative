import type { Metadata } from "next";
import { TourListPage } from "@/features/tours/tour-list-page";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.tours.national.meta, "/tours/national");
}

export default async function NationalToursPage() {
  const t = await getDictionary(await getLocale());
  return (
    <TourListPage
      tours={t.site.tours}
      list={t.site.tours.national}
      heroImage="/media/v2/tours/national-hero.jpg"
      dreamImage="/media/v2/tours/dream-national.jpg"
      about={{ main: "/media/v2/tours/national-about.jpg", small: ["/media/v2/tours/national-eye.jpg", "/media/v2/tours/national-bridge.jpg"] }}
    />
  );
}
