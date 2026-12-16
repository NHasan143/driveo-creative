"use client";

import { AuthGate } from "@/admin/components/auth/auth-gate";
import { ItemLoader } from "@/admin/components/content/item-loader";
import { TourEditor } from "@/admin/features/tours/tour-editor";

export default function EditTourPage() {
  return (
    <AuthGate>
      <ItemLoader collection="tours" noun="tour" backHref="/admin/tours">
        {(tour) => <TourEditor tour={tour} />}
      </ItemLoader>
    </AuthGate>
  );
}
