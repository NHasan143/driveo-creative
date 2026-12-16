import { z } from "zod";
import type { Draft } from "@/admin/lib/content/repository";
import { imageSchema, localized, seoMetaSchema, slugSchema, statusSchema } from "@/admin/lib/content/schemas";
import { emptyLocalized, emptySeoMeta, TOUR_CATEGORIES, type Tour } from "@/admin/lib/content/types";

export const tourSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  status: statusSchema,
  category: z.enum(TOUR_CATEGORIES),
  duration: localized(30),
  title: localized(80),
  tagline: localized(120),
  body: localized(900),
  image: imageSchema,
  imageAlt: localized(125, { optional: true }),
  seo: seoMetaSchema,
});

export type TourFormValues = z.infer<typeof tourSchema>;

export function toTourForm(tour: Tour | null): TourFormValues {
  if (tour) {
    const { order: _order, updatedAt: _updatedAt, ...rest } = tour;
    return structuredClone(rest);
  }
  return {
    slug: "",
    status: "draft",
    category: "national",
    duration: emptyLocalized(),
    title: emptyLocalized(),
    tagline: emptyLocalized(),
    body: emptyLocalized(),
    image: "",
    imageAlt: emptyLocalized(),
    seo: emptySeoMeta(),
  };
}

export function duplicateTour(tour: Tour): Draft<Tour> {
  const { id: _id, order: _order, updatedAt: _updatedAt, ...rest } = tour;
  return {
    ...structuredClone(rest),
    slug: `${tour.slug}-copy`.slice(0, 60),
    status: "draft",
    title: { ...tour.title, en: `${tour.title.en} (copy)` },
  };
}
