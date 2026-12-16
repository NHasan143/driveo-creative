"use client";

import { useMemo } from "react";
import type { PickerOption } from "@/admin/components/form/pickers";
import { useCollection } from "@/admin/lib/content/hooks";

/** Every page an FAQ can be shown on: the fixed pages, then the service pages. Keyed by slug. */
export function useFaqPageOptions(): PickerOption[] {
  const { data: pages = [] } = useCollection("pages");
  const { data: services = [] } = useCollection("services");
  return useMemo(
    () => [
      ...pages.filter((page) => page.group !== "legal").map((page) => ({ id: page.slug, label: page.name, detail: page.path })),
      ...services.map((service) => ({ id: service.slug, label: service.title.en, detail: `/services/${service.slug}` })),
    ],
    [pages, services],
  );
}
