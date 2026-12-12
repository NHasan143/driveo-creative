"use client";

import { useMemo } from "react";
import { useCollection } from "@/admin/lib/content/hooks";
import { subjectsFrom } from "@/admin/lib/seo/audit";

/** Every page, service and tour as an SEO subject, for site-wide checks (duplicates, scores). */
export function useSiteSubjects() {
  const pages = useCollection("pages");
  const services = useCollection("services");
  const tours = useCollection("tours");
  const subjects = useMemo(
    () => subjectsFrom({ pages: pages.data, services: services.data, tours: tours.data }),
    [pages.data, services.data, tours.data],
  );
  return {
    subjects,
    isPending: pages.isPending || services.isPending || tours.isPending,
    pendingError: pages.error ?? tours.error ?? null,
  };
}
