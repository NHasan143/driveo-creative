import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { PageHeader } from "@/admin/components/layout/page-header";
import { Button } from "@/admin/components/ui/button";
import { FaqsList } from "@/admin/features/faqs/faqs-list";

export const metadata: Metadata = { title: "FAQs" };

export default function FaqsPage() {
  return (
    <AuthGate>
      <PageHeader
        title="FAQs"
        description="Questions and answers shown in the FAQ sections of the website. One question can appear on several pages."
        actions={
          <Button asChild>
            <Link href="/admin/faqs/new">
              <Plus aria-hidden="true" />
              New question
            </Link>
          </Button>
        }
      />
      <FaqsList />
    </AuthGate>
  );
}
