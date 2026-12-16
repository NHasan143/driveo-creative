"use client";

import { AuthGate } from "@/admin/components/auth/auth-gate";
import { ItemLoader } from "@/admin/components/content/item-loader";
import { PageEditor } from "@/admin/features/pages/page-editor";

export default function EditPagePage() {
  return (
    <AuthGate>
      <ItemLoader collection="pages" noun="page" backHref="/admin/pages">
        {(page) => <PageEditor page={page} />}
      </ItemLoader>
    </AuthGate>
  );
}
