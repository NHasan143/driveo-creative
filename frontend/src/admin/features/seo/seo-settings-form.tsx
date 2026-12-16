"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Code2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { EditorShell } from "@/admin/components/form/editor-shell";
import { ImageField } from "@/admin/components/form/image-field";
import { LocalizedField } from "@/admin/components/form/localized-field";
import { applyTemplateExample } from "@/admin/components/seo/template-example";
import { Field } from "@/admin/components/ui/field";
import { Input, Textarea } from "@/admin/components/ui/input";
import { Card, CardBody, CardHeader, Skeleton } from "@/admin/components/ui/primitives";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { localized } from "@/admin/lib/content/schemas";
import { useSaveSeoSettings, useSeoSettings } from "@/admin/lib/seo/hooks";
import { previewHost } from "@/admin/components/seo/previews";
import type { SeoSettings } from "@/admin/lib/seo/types";

const settingsSchema = z.object({
  siteName: z.string().trim().min(2, "Enter the site name.").max(60),
  titleTemplate: z
    .string()
    .trim()
    .max(80)
    .refine((value) => value.includes("%s"), "Include %s where the page title goes, e.g. “%s | Driveo Exclusive”."),
  defaultDescription: localized(170),
  defaultOgImage: z.string(),
  organization: z.object({
    legalName: z.string().trim().max(120),
    logo: z.string(),
    phone: z.string().trim().max(30),
    email: z.union([z.literal(""), z.email("Enter a valid email address.")]),
    streetAddress: z.string().trim().max(120),
    locality: z.string().trim().max(80),
    postalCode: z.string().trim().max(20),
    country: z.string().trim().max(2, "Use the two-letter country code, e.g. GB."),
    priceRange: z.string().trim().max(10),
    sameAsText: z.string(),
  }),
  verification: z.object({ google: z.string().trim().max(120), bing: z.string().trim().max(120) }),
});

type SettingsForm = z.infer<typeof settingsSchema>;

function toForm(settings: SeoSettings): SettingsForm {
  const { sameAs, ...organization } = settings.organization;
  return {
    siteName: settings.siteName,
    titleTemplate: settings.titleTemplate,
    defaultDescription: settings.defaultDescription,
    defaultOgImage: settings.defaultOgImage,
    organization: { ...organization, sameAsText: sameAs.join("\n") },
    verification: settings.verification,
  };
}

function fromForm(values: SettingsForm, current: SeoSettings): SeoSettings {
  const { sameAsText, ...organization } = values.organization;
  return {
    ...current,
    siteName: values.siteName,
    titleTemplate: values.titleTemplate,
    defaultDescription: values.defaultDescription,
    defaultOgImage: values.defaultOgImage,
    organization: { ...organization, sameAs: sameAsText.split(/\s+/).map((url) => url.trim()).filter(Boolean) },
    verification: values.verification,
  };
}

/** What the website sends to Google about the business (schema.org), built from these settings. */
function structuredData(values: SettingsForm) {
  const org = values.organization;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: values.siteName,
    legalName: org.legalName || undefined,
    url: `https://${previewHost()}`,
    logo: org.logo ? `https://${previewHost()}${org.logo}` : undefined,
    telephone: org.phone || undefined,
    email: org.email || undefined,
    priceRange: org.priceRange || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: org.streetAddress || undefined,
      addressLocality: org.locality || undefined,
      postalCode: org.postalCode || undefined,
      addressCountry: org.country || undefined,
    },
    sameAs: org.sameAsText.split(/\s+/).filter(Boolean),
  };
}

function SettingsEditor({ settings }: { settings: SeoSettings }) {
  const save = useSaveSeoSettings();
  const form = useForm<SettingsForm>({ resolver: zodResolver(settingsSchema), defaultValues: toForm(settings), mode: "onTouched" });
  const values = useWatch({ control: form.control }) as SettingsForm;
  const { register, formState } = form;
  const errors = formState.errors;

  async function onSubmit(next: SettingsForm) {
    try {
      const saved = await save.mutateAsync(fromForm(next, settings));
      form.reset(toForm(saved));
      toast.success("SEO settings saved");
    } catch (error) {
      toast.error("Couldn't save the settings", { description: (error as Error).message });
    }
  }

  return (
    <EditorShell
      form={form}
      noun="settings"
      isNew={false}
      saving={save.isPending}
      onSubmit={onSubmit}
      updatedAt={settings.updatedAt}
      withStatus={false}
      title="SEO settings"
      description="Site-wide defaults, the business details sent to Google, and search console verification."
      breadcrumbs={[{ label: "SEO", href: "/admin/seo" }]}
    >
      <Card>
        <CardHeader title="Titles and defaults" description="Used for every page that doesn't set its own." />
        <CardBody>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Site name" htmlFor="site-name" required error={errors.siteName?.message}>
              <Input id="site-name" {...register("siteName")} />
            </Field>
            <Field
              label="Title template"
              htmlFor="title-template"
              required
              error={errors.titleTemplate?.message}
              hint={`Example: ${applyTemplateExample(values.titleTemplate ?? "")}`}
            >
              <Input id="title-template" dir="ltr" {...register("titleTemplate")} />
            </Field>
          </div>
          <LocalizedField name="defaultDescription" label="Default meta description" required multiline rows={2} maxLength={170} />
          <ImageField name="defaultOgImage" label="Default sharing image" aspect="1200 / 630" hint="Shown when a page without its own image is shared. 1200 × 630 pixels." />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Business details" description="Sent to Google as structured data, which helps it show your business correctly in search and Maps." />
        <CardBody>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Legal name" htmlFor="org-legal">
              <Input id="org-legal" {...register("organization.legalName")} />
            </Field>
            <Field label="Phone" htmlFor="org-phone">
              <Input id="org-phone" dir="ltr" {...register("organization.phone")} />
            </Field>
            <Field label="Email" htmlFor="org-email" error={errors.organization?.email?.message}>
              <Input id="org-email" type="email" dir="ltr" {...register("organization.email")} />
            </Field>
            <Field label="Price range" htmlFor="org-price" hint="e.g. €€€">
              <Input id="org-price" {...register("organization.priceRange")} />
            </Field>
            <Field label="Street address" htmlFor="org-street">
              <Input id="org-street" {...register("organization.streetAddress")} />
            </Field>
            <Field label="City" htmlFor="org-city">
              <Input id="org-city" {...register("organization.locality")} />
            </Field>
            <Field label="Postcode" htmlFor="org-postcode">
              <Input id="org-postcode" {...register("organization.postalCode")} />
            </Field>
            <Field label="Country code" htmlFor="org-country" error={errors.organization?.country?.message} hint="Two letters, e.g. GB">
              <Input id="org-country" maxLength={2} className="uppercase" {...register("organization.country")} />
            </Field>
          </div>
          <Field label="Official profiles" htmlFor="org-same-as" hint="One link per line: LinkedIn, Instagram, Facebook…">
            <Textarea id="org-same-as" dir="ltr" rows={4} {...register("organization.sameAsText")} />
          </Field>
          <details className="rounded-lg border border-border">
            <summary className="flex cursor-pointer items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-muted-foreground">
              <Code2 aria-hidden="true" className="size-4" />
              Preview the structured data
            </summary>
            <pre className="max-h-80 overflow-auto border-t border-border bg-surface-muted p-3.5 text-[0.7rem] leading-relaxed" dir="ltr">
              {JSON.stringify(structuredData(values), null, 2)}
            </pre>
          </details>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Search console verification"
          description="Proves to Google and Bing that you own the site, so you can see search data in their consoles. Paste only the code from the meta tag they give you."
        />
        <CardBody>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Google Search Console" htmlFor="verify-google" hint={'The content="…" value of google-site-verification'}>
              <Input id="verify-google" dir="ltr" {...register("verification.google")} />
            </Field>
            <Field label="Bing Webmaster Tools" htmlFor="verify-bing" hint={'The content="…" value of msvalidate.01'}>
              <Input id="verify-bing" dir="ltr" {...register("verification.bing")} />
            </Field>
          </div>
        </CardBody>
      </Card>
    </EditorShell>
  );
}

export function SeoSettingsForm() {
  const { data, isPending, error } = useSeoSettings();
  if (error instanceof ApiPendingError) return <ApiPendingNotice what="SEO settings" />;
  if (isPending || !data) return <Skeleton className="h-96 rounded-xl" />;
  return <SettingsEditor settings={data} />;
}
