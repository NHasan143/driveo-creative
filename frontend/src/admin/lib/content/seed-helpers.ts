import { ar } from "@/i18n/dictionaries/ar";
import { bg } from "@/i18n/dictionaries/bg";
import { en, type Dictionary } from "@/i18n/dictionaries/en";
import { fr } from "@/i18n/dictionaries/fr";
import { LOCALES, type Locale, type LocalizedText } from "./types";

/** Helpers that build the admin's starting content from the website's own dictionaries. */

export const DICTIONARIES: Record<Locale, Dictionary> = { en, fr, bg, ar };
export const SEEDED_AT = "2026-10-25T00:00:00.000Z";

/** Reads the same value from every dictionary. */
export function loc(get: (dictionary: Dictionary, locale: Locale) => string): LocalizedText {
  return Object.fromEntries(LOCALES.map((locale) => [locale, get(DICTIONARIES[locale], locale)])) as LocalizedText;
}

/** Zips a list that exists in every dictionary into one entry per item. */
export function locList<T, R>(
  get: (dictionary: Dictionary) => readonly T[],
  map: (pick: (field: (item: T) => string) => LocalizedText, index: number) => R,
): R[] {
  return get(en).map((_, index) => map((field) => loc((dictionary) => field(get(dictionary)[index])), index));
}

/** `Cotswolds & Bath` → `cotswolds-bath`. */
export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}
