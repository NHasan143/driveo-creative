"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { EditorShell } from "@/admin/components/form/editor-shell";
import { LocalizedField } from "@/admin/components/form/localized-field";
import { CheckboxCards } from "@/admin/components/form/pickers";
import { Field } from "@/admin/components/ui/field";
import { Card, CardBody, CardHeader } from "@/admin/components/ui/primitives";
import { useRemoveItem, useSaveItem } from "@/admin/lib/content/hooks";
import type { Faq } from "@/admin/lib/content/types";
import { useFaqPageOptions } from "./faq-pages";
import { faqSchema, faqSlug, toFaqForm, type FaqFormValues } from "./faq-schema";

export function FaqEditor({ faq }: { faq: Faq | null }) {
  const router = useRouter();
  const isNew = !faq;
  const save = useSaveItem("faqs");
  const remove = useRemoveItem("faqs");
  const pageOptions = useFaqPageOptions();

  const form = useForm<FaqFormValues>({
    resolver: zodResolver(faqSchema),
    defaultValues: toFaqForm(faq),
    mode: "onTouched",
  });

  async function onSubmit(values: FaqFormValues) {
    try {
      const saved = await save.mutateAsync(isNew ? { ...values, slug: faqSlug(values.question.en) } : values);
      form.reset(toFaqForm(saved));
      toast.success(isNew ? "Question added" : "Changes saved");
      if (isNew) router.replace(`/admin/faqs/${saved.id}`);
    } catch (error) {
      toast.error("Couldn't save the question", { description: (error as Error).message });
    }
  }

  return (
    <EditorShell
      form={form}
      noun="question"
      isNew={isNew}
      saving={save.isPending}
      onSubmit={onSubmit}
      updatedAt={faq?.updatedAt}
      title={isNew ? "New question" : faq.question.en || "Untitled question"}
      description={isNew ? "Add a question and answer, and choose the pages it appears on." : undefined}
      breadcrumbs={[{ label: "FAQs", href: "/admin/faqs" }]}
      onDelete={
        faq
          ? async () => {
              await remove.mutateAsync(faq.id);
              toast.success("Question deleted");
              router.push("/admin/faqs");
            }
          : undefined
      }
    >
      <Card>
        <CardHeader title="Question and answer" description="Shown in the FAQ section of the chosen pages." />
        <CardBody>
          <LocalizedField name="question" label="Question" required maxLength={160} placeholder="Can I change my booking?" />
          <LocalizedField name="answer" label="Answer" required multiline rows={5} maxLength={700} />
          <p className="flex items-start gap-2.5 rounded-lg bg-primary-soft p-3.5 text-xs leading-relaxed text-foreground">
            <Sparkle aria-hidden="true" className="mt-px size-4 shrink-0 text-primary" />
            Published questions are also sent to Google as FAQ data, which can show them directly in search results. Keep answers short, factual and
            complete on their own.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Shown on" description="Pick every page whose FAQ section should include this question." />
        <CardBody>
          <Field label="Pages" error={form.formState.errors.pageKeys?.message}>
            <CheckboxCards name="pageKeys" options={pageOptions} />
          </Field>
        </CardBody>
      </Card>
    </EditorShell>
  );
}
