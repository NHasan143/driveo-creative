import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { FaqEditor } from "@/admin/features/faqs/faq-editor";

export const metadata: Metadata = { title: "New question" };

export default function NewFaqPage() {
  return (
    <AuthGate>
      <FaqEditor faq={null} />
    </AuthGate>
  );
}
