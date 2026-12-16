import type { LocalizedText } from "@/admin/lib/content/types";

/** A permanent (301) or temporary (302) redirect, applied before any page renders. */
export interface Redirect {
  id: string;
  /** Path on this site, e.g. `/old-tours`. Always starts with `/`, no language parameter. */
  from: string;
  /** Path on this site (`/tours`) or a full URL. */
  to: string;
  type: 301 | 302;
  enabled: boolean;
  /** Why it exists, for whoever reads the list later. */
  note: string;
  updatedAt: string;
}

export type RedirectDraft = Omit<Redirect, "id" | "updatedAt"> & { id?: string };

/** Site-wide SEO defaults and the business details used for structured data. */
export interface SeoSettings {
  siteName: string;
  /** `%s` is replaced by the page title, e.g. `%s | Driveo Exclusive`. */
  titleTemplate: string;
  defaultDescription: LocalizedText;
  /** Shared-link image for pages without their own. */
  defaultOgImage: string;
  organization: {
    legalName: string;
    logo: string;
    phone: string;
    email: string;
    streetAddress: string;
    locality: string;
    postalCode: string;
    country: string;
    priceRange: string;
    /** Official profiles (LinkedIn, Instagram…), for the `sameAs` property. */
    sameAs: string[];
  };
  verification: {
    google: string;
    bing: string;
  };
  indexing: {
    /** Master switch: off tells every search engine to stay away (robots: Disallow all). */
    allowIndexing: boolean;
    /** Host names that must never be indexed, e.g. a test domain. */
    noindexHosts: string[];
  };
  sitemap: {
    includeLegalPages: boolean;
  };
  updatedAt: string;
}
