import type { City, ContentSnapshot, Faq, Service, SitePage, Tour, Vehicle } from "./types";

export type CollectionName = "services" | "vehicles" | "cities" | "pages" | "tours" | "faqs";

export interface CollectionItem {
  services: Service;
  vehicles: Vehicle;
  cities: City;
  pages: SitePage;
  tours: Tour;
  faqs: Faq;
}

/** Collections added with the admin redesign. The Django API doesn't serve them yet. */
export const API_PENDING_COLLECTIONS: readonly CollectionName[] = ["pages", "tours", "faqs"];

/** Raised by the API repository for collections the backend doesn't have yet. */
export class ApiPendingError extends Error {
  constructor(readonly collection: CollectionName) {
    super(`The Driveo API doesn't manage ${collection} yet.`);
    this.name = "ApiPendingError";
  }
}

/** Fields the server owns; forms never send them. */
export type Draft<T> = Omit<T, "id" | "order" | "updatedAt"> & { id?: string };

/** Raised for input the store rejects, e.g. a slug already in use. Carries a field for the form. */
export class ContentValidationError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
    this.name = "ContentValidationError";
  }
}

/**
 * Everything the admin reads and writes. Today it is backed by the browser
 * (local-repository.ts); the Django REST API will implement the same contract.
 */
export interface ContentRepository {
  list<C extends CollectionName>(collection: C): Promise<CollectionItem[C][]>;
  get<C extends CollectionName>(collection: C, id: string): Promise<CollectionItem[C] | null>;
  /** Creates when `draft.id` is missing, otherwise updates. Returns the saved record. */
  save<C extends CollectionName>(collection: C, draft: Draft<CollectionItem[C]>): Promise<CollectionItem[C]>;
  remove(collection: CollectionName, id: string): Promise<void>;
  /** Persists a new display order; `ids` lists every item in the collection. */
  reorder(collection: CollectionName, ids: string[]): Promise<void>;
  snapshot(): Promise<ContentSnapshot>;
}
