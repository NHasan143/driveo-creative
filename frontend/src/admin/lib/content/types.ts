/**
 * Content model managed by the admin. These shapes mirror the Django models the
 * backend will expose, so the local store can later be swapped for the API.
 */

export const LOCALES = ["en", "fr", "bg", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  bg: "Български",
  ar: "العربية",
};

/** English is required everywhere; the other languages fall back to it on the website. */
export const DEFAULT_LOCALE: Locale = "en";

export type LocalizedText = Record<Locale, string>;

export type PublishStatus = "published" | "draft";

interface Entity {
  id: string;
  /** URL-safe identifier, e.g. `airport-transfer`. Also the stable API id. */
  slug: string;
  status: PublishStatus;
  /** Position in lists on the website (ascending). */
  order: number;
  updatedAt: string;
}

export const SERVICE_ICONS = ["plane", "route", "clock", "sparkles", "briefcase", "heart", "map", "star"] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];

/** Guide prices are per journey, or per hour for hourly hire. */
export const PRICE_UNITS = ["trip", "hour"] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

/** Every guide price is in euros. */
export const PRICE_CURRENCY = "EUR";

/** A guide price for a service with one vehicle class in one city. */
export interface ServicePrice {
  cityId: string;
  vehicleId: string;
  amount: number;
}

export interface Fact {
  value: LocalizedText;
  label: LocalizedText;
}

export interface TitledCopy {
  title: LocalizedText;
  copy: LocalizedText;
}

export interface Service extends Entity {
  icon: ServiceIcon;
  /** Short category label, e.g. "Transfer". */
  label: LocalizedText;
  title: LocalizedText;
  /** One-paragraph description used on cards and the Services page. */
  summary: LocalizedText;
  /** Detail page headline. */
  headline: LocalizedText;
  included: LocalizedText[];
  facts: Fact[];
  overviewTitle: LocalizedText;
  overviewBody: LocalizedText;
  features: TitledCopy[];
  steps: TitledCopy[];
  heroImage: string;
  overviewImage: string;
  /** Vehicle ids, in recommended order. */
  vehicleIds: string[];
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  priceUnit: PriceUnit;
  /** What bookings cost; the website shows the lowest as a "from" price. */
  prices: ServicePrice[];
}

export interface Vehicle extends Entity {
  name: LocalizedText;
  /** Manufacturer model, e.g. "Mercedes-Benz S-Class · 2026". Not translated. */
  model: string;
  description: LocalizedText;
  passengers: number;
  luggage: number;
  features: LocalizedText[];
  image: string;
}

export interface City extends Entity {
  name: LocalizedText;
  /** Service ids offered in this city. */
  serviceIds: string[];
}

export interface Testimonial {
  id: string;
  quote: LocalizedText;
  attribution: LocalizedText;
  published: boolean;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  snapchat: string;
}

export interface SiteSettings {
  companyName: string;
  tagline: LocalizedText;
  phone: string;
  email: string;
  /** International format without spaces, e.g. +443300430976. */
  whatsapp: string;
  social: SocialLinks;
  testimonials: Testimonial[];
  updatedAt: string;
}

/**
 * How a page appears in search results and when shared. Empty title or
 * description fall back to the page's own heading and summary on the website.
 */
export interface SeoMeta {
  title: LocalizedText;
  description: LocalizedText;
  /** The search phrase this page should rank for. Only used by the admin's SEO checks. */
  focusKeyword: LocalizedText;
  /** Image shown when the page is shared (Open Graph / Twitter). Falls back to the hero photo. */
  ogImage: string;
  ogImageAlt: LocalizedText;
  /** Full URL of the preferred version of this page; empty means the page itself. */
  canonical: string;
  /** Hide this page from search engines (robots noindex) and the sitemap. */
  noindex: boolean;
}

/** Sections the website's fixed pages belong to, for grouping in the admin. */
export const PAGE_GROUPS = ["main", "tours", "company", "help", "legal"] as const;
export type PageGroup = (typeof PAGE_GROUPS)[number];

export const PAGE_GROUP_LABELS: Record<PageGroup, string> = {
  main: "Main pages",
  tours: "Chauffeur Tours",
  company: "Company",
  help: "Help",
  legal: "Legal",
};

/**
 * A page whose layout is built into the website (Home, Tours, About…). Its
 * heading, photo and SEO are editable; its structure is not. The slug is the
 * page's stable key, e.g. `home` or `tours-national`.
 */
export interface SitePage extends Entity {
  /** Admin-facing name, e.g. "National Tours". */
  name: string;
  /** Public path without the language, e.g. `/tours/national`. */
  path: string;
  group: PageGroup;
  hero: {
    title: LocalizedText;
    subtitle: LocalizedText;
    image: string;
    imageAlt: LocalizedText;
  };
  seo: SeoMeta;
}

export const TOUR_CATEGORIES = ["national", "international"] as const;
export type TourCategory = (typeof TOUR_CATEGORIES)[number];

export const TOUR_CATEGORY_LABELS: Record<TourCategory, string> = {
  national: "National (United Kingdom)",
  international: "International (from London)",
};

export interface Tour extends Entity {
  category: TourCategory;
  /** e.g. "Full Day", "3 to 4 days". */
  duration: LocalizedText;
  title: LocalizedText;
  tagline: LocalizedText;
  body: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  seo: SeoMeta;
}

export interface Faq extends Entity {
  question: LocalizedText;
  answer: LocalizedText;
  /** Page slugs (SitePage keys or service slugs) where this question is shown. */
  pageKeys: string[];
}

export interface ContentSnapshot {
  services: Service[];
  vehicles: Vehicle[];
  cities: City[];
  pages: SitePage[];
  tours: Tour[];
  faqs: Faq[];
  settings: SiteSettings;
}

export function emptyLocalized(): LocalizedText {
  return { en: "", fr: "", bg: "", ar: "" };
}

export function emptySeoMeta(): SeoMeta {
  return {
    title: emptyLocalized(),
    description: emptyLocalized(),
    focusKeyword: emptyLocalized(),
    ogImage: "",
    ogImageAlt: emptyLocalized(),
    canonical: "",
    noindex: false,
  };
}
