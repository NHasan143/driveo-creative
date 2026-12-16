import { get, set } from "idb-keyval";
import { siteConfig } from "@/config/site";
import { IS_LOCAL_DEMO } from "@/admin/lib/content";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { loc, SEEDED_AT } from "@/admin/lib/content/seed-helpers";
import type { Redirect, RedirectDraft, SeoSettings } from "./types";

/**
 * Redirects and site-wide SEO settings. Kept in this browser (IndexedDB) until
 * the Django API serves them; in API mode the screens say so instead of
 * pretending to save.
 */

const STORAGE_KEY = "driveo-admin:seo:v1";
const LATENCY_MS = 150;

interface SeoStore {
  settings: SeoSettings;
  redirects: Redirect[];
}

export const defaultSeoSettings: SeoSettings = {
  siteName: siteConfig.name,
  titleTemplate: `%s | ${siteConfig.name}`,
  defaultDescription: loc((d) => d.meta.description),
  defaultOgImage: siteConfig.assets.heroPoster,
  organization: {
    legalName: siteConfig.legalName,
    logo: siteConfig.assets.wordmarkDark,
    phone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    streetAddress: "",
    locality: "London",
    postalCode: "",
    country: "GB",
    priceRange: "€€€",
    sameAs: Object.values(siteConfig.social),
  },
  verification: { google: "", bing: "" },
  indexing: { allowIndexing: true, noindexHosts: [] },
  sitemap: { includeLegalPages: true },
  updatedAt: SEEDED_AT,
};

const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
const clone = <T>(value: T): T => structuredClone(value);

let cache: SeoStore | null = null;

function ensureLocal() {
  if (!IS_LOCAL_DEMO) throw new ApiPendingError("pages");
}

async function load(): Promise<SeoStore> {
  if (cache) return cache;
  const stored = await get<SeoStore>(STORAGE_KEY);
  cache = stored ?? { settings: clone(defaultSeoSettings), redirects: [] };
  return cache;
}

async function persist(next: SeoStore) {
  cache = next;
  await set(STORAGE_KEY, next);
}

/** Normalises a path typed by an editor: leading slash, no trailing slash, no spaces. */
export function normalisePath(value: string) {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const path = `/${trimmed.replace(/^\/+/, "")}`.replace(/\s+/g, "-");
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export class RedirectValidationError extends Error {
  constructor(
    message: string,
    readonly field: "from" | "to",
  ) {
    super(message);
    this.name = "RedirectValidationError";
  }
}

/** Rules every redirect must follow; returns the problems, empty when valid. */
export function validateRedirect(draft: RedirectDraft, others: Redirect[]): RedirectValidationError[] {
  const problems: RedirectValidationError[] = [];
  const from = normalisePath(draft.from);
  const to = normalisePath(draft.to);
  if (!draft.from.trim() || from === "/") problems.push(new RedirectValidationError("Enter the old path, e.g. /old-page.", "from"));
  else if (/^https?:/i.test(from)) problems.push(new RedirectValidationError("The old address must be a path on this site, starting with /.", "from"));
  else if (from.startsWith("/admin") || from.startsWith("/_next") || from.startsWith("/media"))
    problems.push(new RedirectValidationError("Admin, system and media paths can't be redirected.", "from"));
  if (!draft.to.trim()) problems.push(new RedirectValidationError("Enter where visitors should go.", "to"));
  if (from === to) problems.push(new RedirectValidationError("A page can't redirect to itself.", "to"));
  const rest = others.filter((other) => other.id !== draft.id);
  if (rest.some((other) => other.from === from))
    problems.push(new RedirectValidationError(`There is already a redirect from ${from}.`, "from"));
  if (rest.some((other) => other.enabled && other.from === to && other.to === from))
    problems.push(new RedirectValidationError(`${to} already redirects back to ${from}. That would loop forever.`, "to"));
  return problems;
}

export const seoStore = {
  async settings() {
    ensureLocal();
    await wait();
    return clone((await load()).settings);
  },

  async saveSettings(settings: SeoSettings) {
    ensureLocal();
    await wait();
    const store = clone(await load());
    store.settings = { ...settings, updatedAt: new Date().toISOString() };
    await persist(store);
    return clone(store.settings);
  },

  async redirects() {
    ensureLocal();
    await wait();
    return clone((await load()).redirects).sort((a, b) => a.from.localeCompare(b.from));
  },

  async saveRedirect(draft: RedirectDraft) {
    ensureLocal();
    await wait();
    const store = clone(await load());
    const problems = validateRedirect(draft, store.redirects);
    if (problems.length) throw problems[0];
    const saved: Redirect = {
      ...draft,
      from: normalisePath(draft.from),
      to: normalisePath(draft.to),
      id: draft.id ?? `redirect_${Math.random().toString(36).slice(2, 8)}`,
      updatedAt: new Date().toISOString(),
    };
    store.redirects = draft.id
      ? store.redirects.map((redirect) => (redirect.id === draft.id ? saved : redirect))
      : [...store.redirects, saved];
    await persist(store);
    return clone(saved);
  },

  async removeRedirect(id: string) {
    ensureLocal();
    await wait();
    const store = clone(await load());
    store.redirects = store.redirects.filter((redirect) => redirect.id !== id);
    await persist(store);
  },
};
