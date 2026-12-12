import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { SeoOverview } from "@/admin/features/seo/seo-overview";

export const metadata: Metadata = { title: "SEO overview" };

export default function SeoPage() {
  return (
    <AuthGate>
      <PageHeader
        title="SEO overview"
        description="How well every published page is set up for search engines, in all four languages, and what to fix next."
      />
      <SeoOverview />
    </AuthGate>
  );
}
