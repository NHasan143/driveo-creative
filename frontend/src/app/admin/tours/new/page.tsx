import type { Metadata } from "next";
import { AuthGate } from "@/admin/components/auth/auth-gate";
import { TourEditor } from "@/admin/features/tours/tour-editor";

export const metadata: Metadata = { title: "New tour" };

export default function NewTourPage() {
  return (
    <AuthGate>
      <TourEditor tour={null} />
    </AuthGate>
  );
}
