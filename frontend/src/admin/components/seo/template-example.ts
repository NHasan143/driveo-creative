import { applyTemplate } from "@/admin/lib/seo/audit";

/** Shows what a title template produces for a sample page. */
export function applyTemplateExample(template: string) {
  return template.trim() ? applyTemplate(template, "Airport Transfers") : "Airport Transfers";
}
