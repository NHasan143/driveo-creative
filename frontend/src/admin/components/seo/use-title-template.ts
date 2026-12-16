"use client";

import { useSeoSettings } from "@/admin/lib/seo/hooks";
import { defaultSeoSettings } from "@/admin/lib/seo/store";

/** The site's title template (e.g. `%s | Driveo Exclusive`), or the default while it loads or in API mode. */
export function useTitleTemplate() {
  const { data } = useSeoSettings();
  return data?.titleTemplate ?? defaultSeoSettings.titleTemplate;
}
