import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { SeoSettingsForm } from "@/admin/features/seo/seo-settings-form";

export const metadata: Metadata = { title: "SEO settings" };

export default function SeoSettingsPage() {
  return (
    <AuthGate>
      <SeoSettingsForm />
    </AuthGate>
  );
}
