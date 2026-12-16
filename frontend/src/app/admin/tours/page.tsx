import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { Button } from "@/admin/components/ui/button";
import { ToursList } from "@/admin/features/tours/tours-list";

export const metadata: Metadata = { title: "Tours" };

export default function ToursPage() {
  return (
    <AuthGate>
      <PageHeader
        title="Tours"
        description="Chauffeur tours shown on the National and International Tours pages. The order here is the order on the website."
        actions={
          <Button asChild>
            <Link href="/admin/tours/new">
              <Plus aria-hidden="true" />
              New tour
            </Link>
          </Button>
        }
      />
      <ToursList />
    </AuthGate>
  );
}
