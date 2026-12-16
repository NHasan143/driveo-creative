import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { SearchAppearance } from "@/admin/features/seo/search-appearance";

export const metadata: Metadata = { title: "Search appearance" };

export default function SearchAppearancePage() {
  return (
    <AuthGate>
      <PageHeader
        title="Search appearance"
        description="The title and description Google shows for every page, side by side. Spot missing, long or duplicate text at a glance."
        breadcrumbs={[{ label: "SEO", href: "/admin/seo" }]}
      />
      <SearchAppearance />
    </AuthGate>
  );
}
