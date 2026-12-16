"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, LayoutTemplate } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { EditorShell } from "@/admin/components/form/editor-shell";
import { EditorTabPanel, EditorTabs } from "@/admin/components/form/editor-tabs";
import { ImageField } from "@/admin/components/form/image-field";
import { LocalizedField } from "@/admin/components/form/localized-field";
import { SeoChecksCard } from "@/admin/components/seo/seo-checks-card";
import { SEO_META_FIELDS, SeoFields } from "@/admin/components/seo/seo-fields";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { Field } from "@/admin/components/ui/field";
import { Input } from "@/admin/components/ui/input";
import { Badge, Card, CardBody, CardHeader } from "@/admin/components/ui/primitives";
import { useSaveItem } from "@/admin/lib/content/hooks";
import { PAGE_GROUP_LABELS, type SitePage } from "@/admin/lib/content/types";
import { pageSubject } from "@/admin/lib/seo/audit";
import { pageSchema, toPageForm, type PageFormValues } from "./page-schema";

/** Edits a fixed website page: its heading, photo and SEO. The layout itself is built into the site. */
export function PageEditor({ page }: { page: SitePage }) {
  const save = useSaveItem("pages");
  const [tab, setTab] = useState("content");
  const { subjects } = useSiteSubjects();

  const form = useForm<PageFormValues>({
    resolver: zodResolver(pageSchema),
    defaultValues: toPageForm(page),
    mode: "onTouched",
  });
  const values = useWatch({ control: form.control }) as PageFormValues;
  const subject = pageSubject({ ...page, ...values, hero: { ...page.hero, ...values.hero }, seo: { ...page.seo, ...values.seo } });

  async function onSubmit(next: PageFormValues) {
    try {
      const saved = await save.mutateAsync(next);
      form.reset(toPageForm(saved));
      toast.success("Changes saved");
    } catch (error) {
      toast.error("Couldn't save the page", { description: (error as Error).message });
    }
  }

  return (
    <EditorShell
      form={form}
      noun="page"
      isNew={false}
      saving={save.isPending}
      onSubmit={onSubmit}
      updatedAt={page.updatedAt}
      withStatus={false}
      title={page.name}
      description={
        <span className="inline-flex flex-wrap items-center gap-2">
          <Badge>{PAGE_GROUP_LABELS[page.group]}</Badge>
          <a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium hover:text-foreground" dir="ltr">
            {page.path}
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        </span>
      }
      breadcrumbs={[{ label: "Pages", href: "/admin/pages" }]}
      onInvalid={(path) => setTab(path.startsWith("seo.") ? "seo" : "content")}
      asideTop={<SeoChecksCard subject={subject} others={subjects} />}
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
            <CardHeader title="Page heading" description="The large heading and line under it at the top of the page." />
            <CardBody>
              <LocalizedField name="hero.title" label="Heading" required maxLength={140} />
              <LocalizedField name="hero.subtitle" label="Text under the heading" multiline rows={2} maxLength={320} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Header photo" description="The wide photo behind the heading." />
            <CardBody>
              <ImageField name="hero.image" label="Photo" aspect="21 / 9" hint="At least 1600 pixels wide. Landscape photos work best." />
              <LocalizedField name="hero.imageAlt" label="Photo description (alt text)" maxLength={125} hint="Describe what the photo shows, for screen readers and image search." />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="About this page" />
            <CardBody>
              <Field label="Name in the admin" htmlFor="page-name">
                <Input id="page-name" {...form.register("name")} />
              </Field>
              <p className="flex items-start gap-2.5 rounded-lg bg-surface-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
                <LayoutTemplate aria-hidden="true" className="mt-px size-4 shrink-0" />
                The page&apos;s layout and sections are part of the website design. Here you edit its heading, photo and how it appears in search
                results and when shared.
              </p>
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
