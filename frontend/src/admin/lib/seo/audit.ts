import { LOCALES, type Locale, type LocalizedText, type Service, type SitePage, type Tour } from "@/admin/lib/content/types";

/**
 * The admin's SEO checks. Pure functions over content, so they run live in the
 * editor (on unsaved values) and across the whole site on the SEO overview.
 * Thresholds follow common search-result display limits.
 */

export type SubjectKind = "page" | "service" | "tour";
export type Severity = "error" | "warning" | "pass";

export const TITLE_RANGE = { min: 30, max: 60, hardMax: 70 } as const;
export const DESCRIPTION_RANGE = { min: 70, max: 160 } as const;

export interface SeoSubject {
  kind: SubjectKind;
  id: string;
  name: string;
  /** Public path without the language, e.g. `/tours/national`. */
  path: string;
  editHref: string;
  published: boolean;
  seo: {
    title: LocalizedText;
    description: LocalizedText;
    focusKeyword?: LocalizedText;
    ogImage?: string;
    ogImageAlt?: LocalizedText;
    canonical?: string;
    noindex?: boolean;
  };
  /** What the website uses when the SEO fields are empty. */
  fallback: { title: LocalizedText; description: LocalizedText; image?: string; imageAlt?: LocalizedText };
  /** Form paths of the SEO fields, so a check can point at the field to fix. */
  fields: { title: string; description: string; focusKeyword?: string; ogImage?: string; ogImageAlt?: string };
}

export interface SeoCheck {
  id: string;
  severity: Severity;
  label: string;
  detail?: string;
  /** Form field to focus, without the language suffix. */
  field?: string;
}

export interface SeoAudit {
  checks: SeoCheck[];
  score: number;
  errors: number;
  warnings: number;
}

const pick = (text: LocalizedText | undefined, locale: Locale) => text?.[locale]?.trim() ?? "";
const pickOrEnglish = (text: LocalizedText | undefined, locale: Locale) => pick(text, locale) || pick(text, "en");

export function applyTemplate(template: string, title: string) {
  return template.includes("%s") ? template.replace("%s", title) : `${title} ${template}`.trim();
}

/** The title the website actually shows for this page and language. */
export function effectiveTitle(subject: SeoSubject, locale: Locale, template: string) {
  const custom = pickOrEnglish(subject.seo.title, locale);
  if (custom) return { text: custom, source: "custom" as const };
  const fallback = pickOrEnglish(subject.fallback.title, locale);
  return { text: fallback ? applyTemplate(template, fallback) : "", source: fallback ? ("fallback" as const) : ("none" as const) };
}

export function effectiveDescription(subject: SeoSubject, locale: Locale) {
  const custom = pickOrEnglish(subject.seo.description, locale);
  if (custom) return { text: custom, source: "custom" as const };
  const fallback = pickOrEnglish(subject.fallback.description, locale);
  return { text: fallback, source: fallback ? ("fallback" as const) : ("none" as const) };
}

function lengthCheck(
  id: string,
  noun: string,
  length: number,
  range: { min: number; max: number; hardMax?: number },
  field: string,
): SeoCheck {
  if (length === 0) return { id, severity: "error", label: `No ${noun}`, field };
  if (length < range.min)
    return { id, severity: "warning", label: `${capitalise(noun)} is short (${length} characters)`, detail: `Aim for ${range.min}–${range.max}.`, field };
  if (length > (range.hardMax ?? range.max))
    return { id, severity: "warning", label: `${capitalise(noun)} will be cut off (${length} characters)`, detail: `Search results show about ${range.max}.`, field };
  if (length > range.max)
    return { id, severity: "warning", label: `${capitalise(noun)} may be cut off (${length} characters)`, detail: `Aim for ${range.min}–${range.max}.`, field };
  return { id, severity: "pass", label: `${capitalise(noun)} length is good (${length} characters)`, field };
}

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Checks one page in one language. `others` are the site's other pages, for duplicate detection. */
export function auditSubject(subject: SeoSubject, locale: Locale, template: string, others: SeoSubject[] = []): SeoAudit {
  const checks: SeoCheck[] = [];
  const { fields } = subject;
  const title = effectiveTitle(subject, locale, template);
  const description = effectiveDescription(subject, locale);

  // Titles
  if (title.source === "custom") checks.push({ id: "title-set", severity: "pass", label: "Has its own search title", field: fields.title });
  else if (title.source === "fallback")
    checks.push({ id: "title-set", severity: "warning", label: "No search title: uses the page heading", detail: "A title written for search usually performs better.", field: fields.title });
  checks.push(lengthCheck("title-length", "title", title.text.length, TITLE_RANGE, fields.title));

  // Descriptions
  if (description.source === "custom")
    checks.push({ id: "description-set", severity: "pass", label: "Has its own meta description", field: fields.description });
  else if (description.source === "fallback")
    checks.push({ id: "description-set", severity: "warning", label: "No meta description: uses the page summary", field: fields.description });
  checks.push(lengthCheck("description-length", "description", description.text.length, DESCRIPTION_RANGE, fields.description));

  // Uniqueness across the site
  const sameTitle = others.filter((other) => other.id !== subject.id && title.text && effectiveTitle(other, locale, template).text === title.text);
  checks.push(
    sameTitle.length
      ? { id: "title-unique", severity: "error", label: "Same title as another page", detail: sameTitle.map((other) => other.name).join(", "), field: fields.title }
      : { id: "title-unique", severity: "pass", label: "Title is unique", field: fields.title },
  );
  const sameDescription = others.filter(
    (other) => other.id !== subject.id && description.text && effectiveDescription(other, locale).text === description.text,
  );
  checks.push(
    sameDescription.length
      ? { id: "description-unique", severity: "warning", label: "Same description as another page", detail: sameDescription.map((other) => other.name).join(", "), field: fields.description }
      : { id: "description-unique", severity: "pass", label: "Description is unique", field: fields.description },
  );

  // Focus keyword
  if (fields.focusKeyword) {
    const keyword = pick(subject.seo.focusKeyword, locale).toLowerCase();
    if (!keyword) {
      checks.push({ id: "keyword", severity: "warning", label: "No focus keyword", detail: "Add the phrase people search for, to check the title and description use it.", field: fields.focusKeyword });
    } else {
      checks.push(
        title.text.toLowerCase().includes(keyword)
          ? { id: "keyword-title", severity: "pass", label: "Focus keyword is in the title", field: fields.title }
          : { id: "keyword-title", severity: "warning", label: "Focus keyword isn't in the title", field: fields.title },
        description.text.toLowerCase().includes(keyword)
          ? { id: "keyword-description", severity: "pass", label: "Focus keyword is in the description", field: fields.description }
          : { id: "keyword-description", severity: "warning", label: "Focus keyword isn't in the description", field: fields.description },
      );
    }
  }

  // Sharing image and its alt text
  if (fields.ogImage) {
    const image = subject.seo.ogImage || subject.fallback.image;
    const alt = subject.seo.ogImage ? pickOrEnglish(subject.seo.ogImageAlt, locale) : pickOrEnglish(subject.fallback.imageAlt, locale);
    checks.push(
      image
        ? { id: "social-image", severity: "pass", label: subject.seo.ogImage ? "Has its own sharing image" : "Shares with the page photo", field: fields.ogImage }
        : { id: "social-image", severity: "warning", label: "No sharing image: uses the site default", field: fields.ogImage },
    );
    if (image)
      checks.push(
        alt
          ? { id: "image-alt", severity: "pass", label: "Image has alt text", field: fields.ogImageAlt }
          : { id: "image-alt", severity: "warning", label: "Image has no alt text", detail: "Describe the photo for screen readers and image search.", field: fields.ogImageAlt },
      );
  }

  // Indexing
  if (subject.seo.noindex)
    checks.push({ id: "indexing", severity: "warning", label: "Hidden from search engines", detail: "Noindex is on, so this page won't appear in Google." });
  if (subject.seo.canonical && !/^https:\/\/[^\s]+$/.test(subject.seo.canonical))
    checks.push({ id: "canonical", severity: "error", label: "Canonical URL isn't a full https:// address" });

  // Translations
  if (locale !== "en") {
    const titleFallsBack = !pick(subject.seo.title, locale) && pick(subject.seo.title, "en");
    const descriptionFallsBack = !pick(subject.seo.description, locale) && pick(subject.seo.description, "en");
    if (titleFallsBack || descriptionFallsBack)
      checks.push({ id: "translated", severity: "warning", label: "Not translated: shows the English text", field: titleFallsBack ? fields.title : fields.description });
  }

  return summarise(checks);
}

function summarise(checks: SeoCheck[]): SeoAudit {
  const errors = checks.filter((check) => check.severity === "error").length;
  const warnings = checks.filter((check) => check.severity === "warning").length;
  const points = checks.reduce((sum, check) => sum + (check.severity === "pass" ? 1 : check.severity === "warning" ? 0.5 : 0), 0);
  return { checks, errors, warnings, score: checks.length ? Math.round((points / checks.length) * 100) : 100 };
}

export interface SiteIssue {
  subject: SeoSubject;
  locale: Locale;
  check: SeoCheck;
}

export interface SiteAudit {
  score: number;
  scoreByLocale: Record<Locale, number>;
  perSubject: Map<string, Record<Locale, SeoAudit>>;
  issues: SiteIssue[];
  /** Problems counted once per page, whatever the number of languages affected. */
  errors: number;
  warnings: number;
}

/** Audits every published page in every language. */
export function auditSite(subjects: SeoSubject[], template: string): SiteAudit {
  const live = subjects.filter((subject) => subject.published);
  const perSubject = new Map<string, Record<Locale, SeoAudit>>();
  const issues: SiteIssue[] = [];
  const scoreByLocale = Object.fromEntries(LOCALES.map((locale) => [locale, 0])) as Record<Locale, number>;

  for (const subject of live) {
    const results = {} as Record<Locale, SeoAudit>;
    for (const locale of LOCALES) {
      const audit = auditSubject(subject, locale, template, live);
      results[locale] = audit;
      scoreByLocale[locale] += audit.score;
      audit.checks
        .filter((check) => check.severity !== "pass")
        .forEach((check) => issues.push({ subject, locale, check }));
    }
    perSubject.set(subject.id, results);
  }

  for (const locale of LOCALES) scoreByLocale[locale] = live.length ? Math.round(scoreByLocale[locale] / live.length) : 100;
  const score = Math.round(LOCALES.reduce((sum, locale) => sum + scoreByLocale[locale], 0) / LOCALES.length);
  issues.sort((a, b) => (a.check.severity === b.check.severity ? 0 : a.check.severity === "error" ? -1 : 1));

  // Count each problem once per page, however many languages it affects.
  const unique = (severity: Severity) =>
    new Set(issues.filter((issue) => issue.check.severity === severity).map((issue) => `${issue.subject.id}:${issue.check.id}`)).size;

  return { score, scoreByLocale, perSubject, issues, errors: unique("error"), warnings: unique("warning") };
}

/* ---------------------------------------------------------------- */
/* Turning content records into audit subjects                       */
/* ---------------------------------------------------------------- */

export function pageSubject(page: SitePage): SeoSubject {
  return {
    kind: "page",
    id: page.id,
    name: page.name,
    path: page.path,
    editHref: `/admin/pages/${page.id}`,
    published: page.status === "published",
    seo: page.seo,
    fallback: { title: page.hero.title, description: page.hero.subtitle, image: page.hero.image, imageAlt: page.hero.imageAlt },
    fields: { title: "seo.title", description: "seo.description", focusKeyword: "seo.focusKeyword", ogImage: "seo.ogImage", ogImageAlt: "seo.ogImageAlt" },
  };
}

export function tourSubject(tour: Tour): SeoSubject {
  return {
    kind: "tour",
    id: tour.id,
    name: tour.title.en || "Untitled tour",
    path: `/tours/${tour.category}#${tour.slug}`,
    editHref: `/admin/tours/${tour.id}`,
    published: tour.status === "published",
    seo: tour.seo,
    fallback: { title: tour.title, description: tour.tagline, image: tour.image, imageAlt: tour.imageAlt },
    fields: { title: "seo.title", description: "seo.description", focusKeyword: "seo.focusKeyword", ogImage: "seo.ogImage", ogImageAlt: "seo.ogImageAlt" },
  };
}

export function serviceSubject(service: Service): SeoSubject {
  return {
    kind: "service",
    id: service.id,
    name: service.title.en || "Untitled service",
    path: `/services/${service.slug}`,
    editHref: `/admin/services/${service.id}`,
    published: service.status === "published",
    seo: { title: service.seoTitle, description: service.seoDescription },
    fallback: { title: service.title, description: service.summary, image: service.heroImage },
    fields: { title: "seoTitle", description: "seoDescription" },
  };
}

export function subjectsFrom(content: { pages?: SitePage[]; services?: Service[]; tours?: Tour[] }): SeoSubject[] {
  return [
    ...(content.pages ?? []).map(pageSubject),
    ...(content.services ?? []).map(serviceSubject),
    ...(content.tours ?? []).map(tourSubject),
  ];
}

export function scoreTone(score: number) {
  return score >= 85 ? "success" : score >= 60 ? "warning" : "danger";
}
