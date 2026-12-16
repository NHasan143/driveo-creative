import { SERVICE_SLUGS } from "@/config/services";
import { LEGAL_DOCS } from "@/features/legal/legal-content";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { DICTIONARIES, loc, locList, SEEDED_AT, slugify } from "./seed-helpers";
import {
  emptyLocalized,
  emptySeoMeta,
  type Faq,
  type Locale,
  type LocalizedText,
  type PageGroup,
  type SeoMeta,
  type SitePage,
  type Tour,
  type TourCategory,
} from "./types";

/**
 * Starting content for the pages, tours and FAQs added with the admin redesign,
 * read from the website's dictionaries so every language starts filled in.
 */

interface PageSource {
  key: string;
  name: string;
  path: string;
  group: PageGroup;
  image: string;
  meta: (d: Dictionary, locale: Locale) => { title: string; description: string };
  heading: (d: Dictionary, locale: Locale) => { title: string; subtitle: string; imageAlt?: string };
}

const hero = (h: { lead: string; accent: string; sub: string; imageAlt?: string }) => ({
  title: `${h.lead} ${h.accent}`,
  subtitle: h.sub,
  imageAlt: h.imageAlt,
});

const legal = (doc: "privacy" | "terms" | "cookies") => ({
  meta: (_d: Dictionary, locale: Locale) => ({
    title: LEGAL_DOCS[doc][locale].metaTitle,
    description: LEGAL_DOCS[doc][locale].metaDescription,
  }),
  heading: (_d: Dictionary, locale: Locale) => ({
    title: LEGAL_DOCS[doc][locale].title,
    subtitle: LEGAL_DOCS[doc][locale].intro,
  }),
});

const PAGE_SOURCES: PageSource[] = [
  {
    key: "home",
    name: "Home",
    path: "/",
    group: "main",
    image: "/media/v2/home/hero.jpg",
    meta: (d) => d.meta,
    heading: (d) => hero(d.site.home.hero),
  },
  {
    key: "services",
    name: "All services",
    path: "/services",
    group: "main",
    image: "/media/v2/hourly/hero.jpg",
    meta: (d) => d.pages.services.meta,
    heading: (d) => ({ title: d.pages.services.title, subtitle: d.pages.services.intro }),
  },
  {
    key: "fleet",
    name: "Our Fleet",
    path: "/fleet",
    group: "main",
    image: "/media/v2/fleet/hero.jpg",
    meta: (d) => d.site.fleet.meta,
    heading: (d) => hero(d.site.fleet.hero),
  },
  {
    key: "cities",
    name: "Cities",
    path: "/cities",
    group: "main",
    image: "",
    meta: (d) => d.pages.cities.meta,
    heading: (d) => ({ title: d.pages.cities.title, subtitle: d.pages.cities.intro }),
  },
  {
    key: "tours",
    name: "Chauffeur Tours",
    path: "/tours",
    group: "tours",
    image: "/media/v2/tours/hero.jpg",
    meta: (d) => d.site.tours.meta,
    heading: (d) => hero(d.site.tours.hero),
  },
  {
    key: "tours-national",
    name: "National Tours",
    path: "/tours/national",
    group: "tours",
    image: "/media/v2/tours/national-hero.jpg",
    meta: (d) => d.site.tours.national.meta,
    heading: (d) => hero(d.site.tours.national.hero),
  },
  {
    key: "tours-international",
    name: "International Tours",
    path: "/tours/international",
    group: "tours",
    image: "/media/v2/tours/international-hero.jpg",
    meta: (d) => d.site.tours.international.meta,
    heading: (d) => hero(d.site.tours.international.hero),
  },
  {
    key: "business",
    name: "For Business",
    path: "/business",
    group: "company",
    image: "/media/v2/business/hero.jpg",
    meta: (d) => d.site.business.meta,
    heading: (d) => hero(d.site.business.hero),
  },
  {
    key: "chauffeurs",
    name: "For chauffeurs",
    path: "/chauffeurs",
    group: "company",
    image: "/media/v2/chauffeurs/hero.jpg",
    meta: (d) => d.site.chauffeurs.meta,
    heading: (d) => hero(d.site.chauffeurs.hero),
  },
  {
    key: "about",
    name: "About Us",
    path: "/about",
    group: "company",
    image: "/media/v2/about/hero.jpg",
    meta: (d) => d.site.about.meta,
    heading: (d) => hero(d.site.about.hero),
  },
  {
    key: "process",
    name: "How it works",
    path: "/process",
    group: "help",
    image: "",
    meta: (d) => d.pages.process.meta,
    heading: (d) => ({ title: d.pages.process.title, subtitle: d.pages.process.intro }),
  },
  {
    key: "help",
    name: "Help",
    path: "/help",
    group: "help",
    image: "",
    meta: (d) => d.help.meta,
    heading: (d) => ({ title: d.help.title, subtitle: d.help.intro }),
  },
  { key: "privacy", name: "Privacy Policy", path: "/privacy", group: "legal", image: "", ...legal("privacy") },
  { key: "terms", name: "Terms of Service", path: "/terms", group: "legal", image: "", ...legal("terms") },
  { key: "cookies", name: "Cookie Policy", path: "/cookies", group: "legal", image: "", ...legal("cookies") },
];

function seoFrom(title: LocalizedText, description: LocalizedText): SeoMeta {
  return { ...emptySeoMeta(), title, description };
}

export const seedPages: SitePage[] = PAGE_SOURCES.map((source, order) => ({
  id: `page_${source.key.replace(/-/g, "_")}`,
  slug: source.key,
  status: "published",
  order,
  updatedAt: SEEDED_AT,
  name: source.name,
  path: source.path,
  group: source.group,
  hero: {
    title: loc((d, locale) => source.heading(d, locale).title),
    subtitle: loc((d, locale) => source.heading(d, locale).subtitle),
    image: source.image,
    imageAlt: loc((d, locale) => source.heading(d, locale).imageAlt ?? ""),
  },
  seo: seoFrom(
    loc((d, locale) => source.meta(d, locale).title),
    loc((d, locale) => source.meta(d, locale).description),
  ),
}));

function toursOf(category: TourCategory, offset: number): Tour[] {
  return locList(
    (d) => d.site.tours[category].items,
    (pick, index) => {
      const item = DICTIONARIES.en.site.tours[category].items[index];
      return {
        id: `tour_${category}_${index + 1}`,
        slug: slugify(item.title),
        status: "published" as const,
        order: offset + index,
        updatedAt: SEEDED_AT,
        category,
        duration: pick((tour) => tour.duration),
        title: pick((tour) => tour.title),
        tagline: pick((tour) => tour.tagline),
        body: pick((tour) => tour.body),
        image: `/media/v2/tours/${item.image}.jpg`,
        imageAlt: pick((tour) => tour.title),
        seo: emptySeoMeta(),
      };
    },
  );
}

const nationalTours = toursOf("national", 0);
export const seedTours: Tour[] = [...nationalTours, ...toursOf("international", nationalTours.length)];

interface FaqSource {
  pageKey: string;
  list: (d: Dictionary) => readonly { q: string; a: string }[];
}

const FAQ_SOURCES: FaqSource[] = [
  { pageKey: SERVICE_SLUGS.airport_transfer, list: (d) => d.site.services.airport.faq },
  { pageKey: SERVICE_SLUGS.hourly_hire, list: (d) => d.site.services.hourly.faq },
  { pageKey: SERVICE_SLUGS.point_to_point, list: (d) => d.site.services.city.faq },
  { pageKey: "tours", list: (d) => d.site.tours.faq },
  { pageKey: "fleet", list: (d) => d.site.fleet.faq },
  { pageKey: "help", list: (d) => d.help.faqs },
];

export const seedFaqs: Faq[] = FAQ_SOURCES.flatMap((source, group) =>
  locList(source.list, (pick, index) => ({
    id: `faq_${source.pageKey.replace(/-/g, "_")}_${index + 1}`,
    slug: `faq-${source.pageKey}-${index + 1}`,
    status: "published" as const,
    order: group * 100 + index,
    updatedAt: SEEDED_AT,
    question: pick((faq) => faq.q),
    answer: pick((faq) => faq.a),
    pageKeys: [source.pageKey],
  })),
);

/** Empty localized text, re-exported for editors that create new records. */
export { emptyLocalized };
