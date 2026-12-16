import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { PagesList } from "@/admin/features/pages/pages-list";

export const metadata: Metadata = { title: "Pages" };

export default function PagesPage() {
  return (
    <AuthGate>
      <PageHeader
        title="Pages"
        description="The website's main pages. Edit each page's heading and photo, and how it appears in Google and when shared."
      />
      <PagesList />
    </AuthGate>
  );
}
