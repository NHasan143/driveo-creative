import { z } from "zod";
import { slugify } from "@/admin/components/form/slug-field";
import type { Draft } from "@/admin/lib/content/repository";
import { localized, slugSchema, statusSchema } from "@/admin/lib/content/schemas";
import { emptyLocalized, type Faq } from "@/admin/lib/content/types";

export const faqSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  status: statusSchema,
  question: localized(160),
  answer: localized(700),
  pageKeys: z.array(z.string()).min(1, "Choose at least one page to show this question on."),
});

export type FaqFormValues = z.infer<typeof faqSchema>;

/** FAQs have no public URL; the slug is an internal id made from the question. */
export function faqSlug(question: string) {
  const base = slugify(question).slice(0, 44).replace(/-+$/, "") || "question";
  return `faq-${base}-${Math.random().toString(36).slice(2, 6)}`;
}

export function toFaqForm(faq: Faq | null): FaqFormValues {
  if (faq) {
    const { order: _order, updatedAt: _updatedAt, ...rest } = faq;
    return structuredClone(rest);
  }
  return { slug: "faq-new", status: "published", question: emptyLocalized(), answer: emptyLocalized(), pageKeys: [] };
}

export function duplicateFaq(faq: Faq): Draft<Faq> {
  const { id: _id, order: _order, updatedAt: _updatedAt, ...rest } = faq;
  return { ...structuredClone(rest), slug: faqSlug(faq.question.en), status: "draft", question: { ...faq.question, en: `${faq.question.en} (copy)` } };
}
