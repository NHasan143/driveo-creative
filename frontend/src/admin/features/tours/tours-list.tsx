"use client";

import { Map } from "lucide-react";
import { CollectionList } from "@/admin/components/content/collection-list";
import { Badge } from "@/admin/components/ui/primitives";
import { duplicateTour } from "./tour-schema";

export function ToursList() {
  return (
    <CollectionList
      collection="tours"
      noun="tour"
      basePath="/admin/tours"
      emptyIcon={<Map />}
      emptyDescription="Tours appear as cards on the National and International Tours pages."
      searchText={(tour) => `${tour.title.en} ${tour.tagline.en} ${tour.category} ${tour.slug}`}
      displayName={(tour) => tour.title.en || "Untitled tour"}
      duplicate={duplicateTour}
      extraColumn={{
        label: "List",
        render: (tour) => <Badge tone={tour.category === "national" ? "primary" : "neutral"}>{tour.category === "national" ? "National" : "International"}</Badge>,
      }}
      renderPrimary={(tour) => (
        <span className="flex min-w-0 items-center gap-3">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
            {tour.image && (
              // eslint-disable-next-line @next/next/no-img-element -- may be a local data URL
              <img src={tour.image} alt="" className="size-full object-cover" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-foreground group-hover:text-primary">{tour.title.en || "Untitled tour"}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {tour.duration.en} · {tour.tagline.en}
            </span>
          </span>
        </span>
      )}
    />
  );
}
