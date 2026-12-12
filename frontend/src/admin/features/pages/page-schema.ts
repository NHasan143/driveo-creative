import { z } from "zod";
import { localized, seoMetaSchema, slugSchema, statusSchema } from "@/admin/lib/content/schemas";
import { PAGE_GROUPS, type SitePage } from "@/admin/lib/content/types";

export const pageSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  status: statusSchema,
  name: z.string().trim().min(2, "Give the page a name for the admin.").max(60, "Keep the name under 60 characters."),
  path: z.string(),
  group: z.enum(PAGE_GROUPS),
  hero: z.object({
    title: localized(140),
    subtitle: localized(320, { optional: true }),
    image: z.string(),
    imageAlt: localized(125, { optional: true }),
  }),
  seo: seoMetaSchema,
});

export type PageFormValues = z.infer<typeof pageSchema>;

export function toPageForm(page: SitePage): PageFormValues {
  const { order: _order, updatedAt: _updatedAt, ...rest } = page;
  return structuredClone(rest);
}
