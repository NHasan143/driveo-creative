"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { EditorShell } from "@/admin/components/form/editor-shell";
import { EditorTabPanel, EditorTabs } from "@/admin/components/form/editor-tabs";
import { ImageField } from "@/admin/components/form/image-field";
import { LocalizedField } from "@/admin/components/form/localized-field";
import { SlugField } from "@/admin/components/form/slug-field";
import { SeoChecksCard } from "@/admin/components/seo/seo-checks-card";
import { SEO_META_FIELDS, SeoFields } from "@/admin/components/seo/seo-fields";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { Field } from "@/admin/components/ui/field";
import { Select } from "@/admin/components/ui/input";
import { Card, CardBody, CardHeader } from "@/admin/components/ui/primitives";
import { useRemoveItem, useSaveItem } from "@/admin/lib/content/hooks";
import { ContentValidationError } from "@/admin/lib/content/repository";
import { TOUR_CATEGORIES, TOUR_CATEGORY_LABELS, type Tour } from "@/admin/lib/content/types";
import { tourSubject } from "@/admin/lib/seo/audit";
import { toTourForm, tourSchema, type TourFormValues } from "./tour-schema";

export function TourEditor({ tour }: { tour: Tour | null }) {
  const router = useRouter();
  const isNew = !tour;
  const save = useSaveItem("tours");
  const remove = useRemoveItem("tours");
  const [tab, setTab] = useState("content");
  const { subjects } = useSiteSubjects();

  const form = useForm<TourFormValues>({
    resolver: zodResolver(tourSchema),
    defaultValues: toTourForm(tour),
    mode: "onTouched",
  });
  const values = useWatch({ control: form.control }) as TourFormValues;
  const subject = tourSubject({
    ...toTourForm(tour),
    ...values,
    seo: { ...toTourForm(tour).seo, ...values.seo },
    id: tour?.id ?? "new-tour",
    order: tour?.order ?? 0,
    updatedAt: tour?.updatedAt ?? "",
  } as Tour);

  async function onSubmit(next: TourFormValues) {
    try {
      const saved = await save.mutateAsync(next);
      form.reset(toTourForm(saved));
      toast.success(isNew ? "Tour created" : "Changes saved", {
        description: saved.status === "draft" ? "It's a draft, so it isn't shown on the website yet." : undefined,
      });
      if (isNew) router.replace(`/admin/tours/${saved.id}`);
    } catch (error) {
      if (error instanceof ContentValidationError && error.field) {
        setTab("content");
        form.setError(error.field as "slug", { message: error.message }, { shouldFocus: true });
      } else {
        toast.error("Couldn't save the tour", { description: (error as Error).message });
      }
    }
  }

  return (
    <EditorShell
      form={form}
      noun="tour"
      isNew={isNew}
      saving={save.isPending}
      onSubmit={onSubmit}
      updatedAt={tour?.updatedAt}
      title={isNew ? "New tour" : tour.title.en || "Untitled tour"}
      description={isNew ? "Add a chauffeur tour. Save it as a draft until it's ready." : undefined}
      breadcrumbs={[{ label: "Tours", href: "/admin/tours" }]}
      onInvalid={(path) => setTab(path.startsWith("seo.") ? "seo" : "content")}
      asideTop={<SeoChecksCard subject={subject} others={subjects} />}
      onDelete={
        tour
          ? async () => {
              await remove.mutateAsync(tour.id);
              toast.success(`"${tour.title.en}" deleted`);
              router.push("/admin/tours");
            }
          : undefined
      }
    >
      <EditorTabs
        tab={tab}
        onTabChange={setTab}
        tabs={[
          { id: "content", label: "Content" },
          { id: "seo", label: "SEO" },
        ]}
      >
        <EditorTabPanel id="content">
          <Card>
            <CardHeader title="Tour" description="Shown as a card on the National or International Tours page." />
            <CardBody>
              <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
                <LocalizedField name="title" label="Tour name" required maxLength={80} placeholder="The Cotswolds" />
                <LocalizedField name="duration" label="Duration" required maxLength={30} placeholder="Full Day" />
              </div>
              <LocalizedField name="tagline" label="Tagline" required maxLength={120} hint="One line in italics under the name." placeholder="Honey-stone villages and storybook lanes" />
              <LocalizedField name="body" label="Description" required multiline rows={5} maxLength={900} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Tour list" htmlFor="tour-category">
                  <Select id="tour-category" {...form.register("category")}>
                    {TOUR_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {TOUR_CATEGORY_LABELS[category]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <SlugField source="title.en" prefix={`/tours/${values.category ?? "national"}#`} autoFollow={isNew} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Photo" description="Shown at the top of the tour card." />
            <CardBody>
              <ImageField name="image" label="Tour photo" required aspect="393 / 236" hint="A landscape photo of the destination." />
              <LocalizedField name="imageAlt" label="Photo description (alt text)" maxLength={125} hint="Describe what the photo shows." />
            </CardBody>
          </Card>
        </EditorTabPanel>

        <EditorTabPanel id="seo">
          <SeoFields names={SEO_META_FIELDS} subject={subject} />
        </EditorTabPanel>
      </EditorTabs>
    </EditorShell>
  );
}
