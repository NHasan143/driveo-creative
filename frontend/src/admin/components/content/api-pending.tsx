import { PlugZap } from "lucide-react";
import { Card, EmptyState } from "@/admin/components/ui/primitives";

/** Shown in API mode for screens whose data the Django API doesn't serve yet. */
export function ApiPendingNotice({ what }: { what: string }) {
  return (
    <Card>
      <EmptyState
        icon={<PlugZap aria-hidden="true" />}
        title={`${what} need a backend update`}
        description={`The Driveo API doesn't store ${what.toLowerCase()} yet. Until it does, try this screen in demo mode (NEXT_PUBLIC_ADMIN_CONTENT_SOURCE=local), where changes are kept in this browser.`}
      />
    </Card>
  );
}
