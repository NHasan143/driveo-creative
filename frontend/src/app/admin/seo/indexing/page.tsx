import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { Indexing } from "@/admin/features/seo/indexing";

export const metadata: Metadata = { title: "Sitemap & indexing" };

export default function IndexingPage() {
  return (
    <AuthGate>
      <PageHeader
        title="Sitemap & indexing"
        description="Which pages search engines may crawl, what goes in the sitemap, and the robots.txt file that tells them."
        breadcrumbs={[{ label: "SEO", href: "/admin/seo" }]}
      />
      <Indexing />
    </AuthGate>
  );
}
