"use client";

import { useController, useFormContext } from "react-hook-form";
import { ImageField } from "@/admin/components/form/image-field";
import { LocalizedField } from "@/admin/components/form/localized-field";
import { useFormLocale } from "@/admin/components/form/form-locale";
import { Field } from "@/admin/components/ui/field";
import { Input } from "@/admin/components/ui/input";
import { Card, CardBody, CardHeader, Switch } from "@/admin/components/ui/primitives";
import { DESCRIPTION_RANGE, effectiveDescription, effectiveTitle, TITLE_RANGE, type SeoSubject } from "@/admin/lib/seo/audit";
import { SerpPreview, SocialPreview } from "./previews";
import { useTitleTemplate } from "./use-title-template";

export interface SeoFieldNames {
  title: string;
  description: string;
  focusKeyword?: string;
  ogImage?: string;
  ogImageAlt?: string;
  canonical?: string;
  noindex?: string;
}

/** The standard field names when a record stores its SEO under `seo`. */
export const SEO_META_FIELDS: SeoFieldNames = {
  title: "seo.title",
  description: "seo.description",
  focusKeyword: "seo.focusKeyword",
  ogImage: "seo.ogImage",
  ogImageAlt: "seo.ogImageAlt",
  canonical: "seo.canonical",
  noindex: "seo.noindex",
};

function NoindexSwitch({ name }: { name: string }) {
  const { control } = useFormContext();
  const { field } = useController({ control, name });
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-border p-3.5">
      <span>
        <span className="block text-sm font-semibold">Hide from search engines</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
          Adds “noindex” and leaves the page out of the sitemap. Visitors can still open it from links.
        </span>
      </span>
      <Switch label="Hide from search engines" checked={Boolean(field.value)} onCheckedChange={(checked) => field.onChange(checked)} />
    </label>
  );
}

/**
 * Everything about how a page appears in Google and when shared: title,
 * description, focus keyword, sharing image, canonical and indexing, with live previews.
 */
export function SeoFields({ names, subject }: { names: SeoFieldNames; subject: SeoSubject }) {
  const locale = useFormLocale();
  const template = useTitleTemplate();
  const { register } = useFormContext();
  const title = effectiveTitle(subject, locale, template);
  const description = effectiveDescription(subject, locale);
  const image = subject.seo.ogImage || subject.fallback.image || "";

  return (
    <>
      <Card>
        <CardHeader
          title="Search results"
          description="How this page appears in Google. Empty fields fall back to the page heading and summary."
        />
        <CardBody>
          <LocalizedField
            name={names.title}
            label="Search title"
            maxLength={TITLE_RANGE.hardMax}
            hint={`Aim for ${TITLE_RANGE.min}–${TITLE_RANGE.max} characters. Put the most important words first.`}
          />
          <LocalizedField
            name={names.description}
            label="Meta description"
            multiline
            rows={3}
            maxLength={DESCRIPTION_RANGE.max + 10}
            hint={`Aim for ${DESCRIPTION_RANGE.min}–${DESCRIPTION_RANGE.max} characters. Say what the page offers and why to click.`}
          />
          {names.focusKeyword && (
            <LocalizedField
              name={names.focusKeyword}
              label="Focus keyword"
              maxLength={60}
              placeholder="chauffeur tours from London"
              hint="The phrase people search for. Only used by the checks on the right; it isn't shown on the website."
            />
          )}
          <SerpPreview locale={locale} path={subject.path} title={title.text} description={description.text} />
        </CardBody>
      </Card>

      {names.ogImage && (
        <Card>
          <CardHeader title="Sharing" description="The image and text shown when someone shares this page on WhatsApp, LinkedIn, Facebook or X." />
          <CardBody>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="grid content-start gap-5">
                <ImageField
                  name={names.ogImage}
                  label="Sharing image"
                  aspect="1200 / 630"
                  hint="1200 × 630 pixels works everywhere. Empty uses the page photo."
                />
                {names.ogImageAlt && (
                  <LocalizedField name={names.ogImageAlt} label="Image description (alt text)" maxLength={125} hint="Describe what the photo shows." />
                )}
              </div>
              <SocialPreview locale={locale} title={title.text} description={description.text} image={image} />
            </div>
          </CardBody>
        </Card>
      )}

      {(names.canonical || names.noindex) && (
        <Card>
          <CardHeader title="Advanced" description="Only change these if you know you need to." />
          <CardBody>
            {names.canonical && (
              <Field
                label="Canonical URL"
                htmlFor="seo-canonical"
                hint="Leave empty. Set it only when this page duplicates another one that search engines should show instead."
              >
                <Input id="seo-canonical" type="url" dir="ltr" placeholder="https://…" {...register(names.canonical)} />
              </Field>
            )}
            {names.noindex && <NoindexSwitch name={names.noindex} />}
          </CardBody>
        </Card>
      )}
    </>
  );
}
