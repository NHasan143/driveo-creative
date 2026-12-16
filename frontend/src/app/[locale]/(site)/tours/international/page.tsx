import type { Metadata } from "next";
import { TourListPage } from "@/features/tours/tour-list-page";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildPageMetadata(locale, t.site.tours.international.meta, "/tours/international");
}

export default async function InternationalToursPage() {
  const t = await getDictionary(await getLocale());
  return (
    <TourListPage
      tours={t.site.tours}
      list={t.site.tours.international}
      heroImage="/media/v2/tours/international-hero.jpg"
      dreamImage="/media/v2/tours/dream-international.jpg"
      about={{ main: "/media/v2/tours/international-about.jpg" }}
    />
  );
}
