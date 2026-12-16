"use client";

import { AuthGate } from "@/admin/components/auth/auth-gate";
import { ItemLoader } from "@/admin/components/content/item-loader";
import { FaqEditor } from "@/admin/features/faqs/faq-editor";

export default function EditFaqPage() {
  return (
    <AuthGate>
      <ItemLoader collection="faqs" noun="question" backHref="/admin/faqs">
        {(faq) => <FaqEditor faq={faq} />}
      </ItemLoader>
    </AuthGate>
  );
}
