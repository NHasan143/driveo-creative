import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { RedirectsManager } from "@/admin/features/seo/redirects-manager";

export const metadata: Metadata = { title: "Redirects" };

export default function RedirectsPage() {
  return (
    <AuthGate>
      <PageHeader
        title="Redirects"
        description="Send old addresses to their new pages, so bookmarks, shared links and search results keep working."
        breadcrumbs={[{ label: "SEO", href: "/admin/seo" }]}
      />
      <RedirectsManager />
    </AuthGate>
  );
}
