"use client";

import { EyeOff, Save } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { previewHost } from "@/admin/components/seo/previews";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { Button } from "@/admin/components/ui/button";
import { Field } from "@/admin/components/ui/field";
import { Textarea } from "@/admin/components/ui/input";
import { Badge, Card, CardBody, CardHeader, Skeleton, Switch } from "@/admin/components/ui/primitives";
import { useCollection } from "@/admin/lib/content/hooks";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { LOCALES } from "@/admin/lib/content/types";
import { useSaveSeoSettings, useSeoSettings } from "@/admin/lib/seo/hooks";
import type { SeoSettings } from "@/admin/lib/seo/types";

/** Private areas that are never indexed, whatever the settings say. */
const ALWAYS_PRIVATE = ["/admin", "/account", "/booking"];

function robotsTxt(indexing: SeoSettings["indexing"], host: string) {
  const lines = ["User-agent: *"];
  if (!indexing.allowIndexing) lines.push("Disallow: /");
  else lines.push("Allow: /", ...ALWAYS_PRIVATE.map((path) => `Disallow: ${path}`));
  lines.push("", `Sitemap: https://${host}/sitemap.xml`);
  return lines.join("\n");
}

function IndexingEditor({ settings }: { settings: SeoSettings }) {
  const save = useSaveSeoSettings();
  const { subjects } = useSiteSubjects();
  const { data: pages = [] } = useCollection("pages");
  const [indexing, setIndexing] = useState(settings.indexing);
  const [hostsText, setHostsText] = useState(settings.indexing.noindexHosts.join("\n"));
  const [includeLegal, setIncludeLegal] = useState(settings.sitemap.includeLegalPages);
  const host = previewHost();

  const legalKeys = new Set(pages.filter((page) => page.group === "legal").map((page) => page.id));
  // Tours live on the National and International pages, so they aren't separate sitemap entries.
  const candidates = subjects.filter((subject) => subject.kind !== "tour");
  const included = candidates.filter(
    (subject) => subject.published && !subject.seo.noindex && (includeLegal || !legalKeys.has(subject.id)),
  );
  const excluded = candidates.filter((subject) => !included.includes(subject));
  const hosts = hostsText.split(/\s+/).map((value) => value.trim().toLowerCase()).filter(Boolean);
  const currentHostBlocked = hosts.includes(host);
  const dirty =
    indexing.allowIndexing !== settings.indexing.allowIndexing ||
    hosts.join(",") !== settings.indexing.noindexHosts.join(",") ||
    includeLegal !== settings.sitemap.includeLegalPages;

  async function submit() {
    try {
      await save.mutateAsync({ ...settings, indexing: { ...indexing, noindexHosts: hosts }, sitemap: { includeLegalPages: includeLegal } });
      toast.success("Indexing settings saved");
    } catch (error) {
      toast.error("Couldn't save", { description: (error as Error).message });
    }
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid gap-6">
        <Card>
          <CardHeader title="Search engine access" />
          <CardBody>
            <label className="flex cursor-pointer items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold">Allow search engines to index the website</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  Turn off only while the site isn&apos;t ready: it tells every search engine to stay away.
                </span>
              </span>
              <Switch label="Allow indexing" checked={indexing.allowIndexing} onCheckedChange={(checked) => setIndexing({ ...indexing, allowIndexing: checked })} />
            </label>
            {!indexing.allowIndexing && (
              <p role="alert" className="rounded-lg bg-danger-soft p-3 text-xs font-semibold text-danger">
                The whole website will disappear from Google over the coming days.
              </p>
            )}
            <Field
              label="Never index these domains"
              htmlFor="noindex-hosts"
              hint="One per line, e.g. a test site like sandboxtest.io. Pages served on these domains tell search engines not to index them."
            >
              <Textarea id="noindex-hosts" dir="ltr" rows={3} value={hostsText} placeholder="sandboxtest.io" onChange={(event) => setHostsText(event.target.value)} />
            </Field>
            {currentHostBlocked && (
              <p className="flex items-center gap-2 text-xs font-semibold text-warning">
                <EyeOff aria-hidden="true" className="size-3.5" />
                This list includes the domain the admin is running on ({host}).
              </p>
            )}
          </CardBody>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader
            title="Sitemap"
            description={`${included.length} pages × ${LOCALES.length} languages = ${included.length * LOCALES.length} addresses at https://${host}/sitemap.xml`}
            actions={
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-muted-foreground">
                Include legal pages
                <Switch label="Include legal pages" checked={includeLegal} onCheckedChange={setIncludeLegal} />
              </label>
            }
          />
          <ul className="max-h-[26rem] divide-y divide-border overflow-y-auto">
            {included.map((subject) => (
              <li key={subject.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium">{subject.name}</span>
                <span className="truncate text-xs text-muted-foreground" dir="ltr">
                  {subject.path}
                </span>
                <span className="hidden gap-1 sm:flex">
                  {LOCALES.map((locale) => (
                    <span key={locale} className="rounded bg-success-soft px-1 text-[0.625rem] leading-4 font-bold text-success uppercase">
                      {locale}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          {excluded.length > 0 && (
            <div className="border-t border-border bg-surface-muted/50 px-5 py-3">
              <p className="text-xs font-semibold text-muted-foreground">Left out ({excluded.length})</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {excluded.map((subject) => (
                  <li key={subject.id}>
                    <Link href={subject.editHref} className="inline-flex">
                      <Badge>
                        {subject.name} · {!subject.published ? "draft" : subject.seo.noindex ? "hidden" : "legal"}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <aside className="grid gap-6 xl:sticky xl:top-20">
        <Card>
          <CardHeader title="robots.txt" description="What the website tells crawlers, with these settings." />
          <CardBody>
            <pre className="overflow-auto rounded-lg bg-surface-muted p-3.5 text-xs leading-relaxed" dir="ltr">
              {robotsTxt({ ...indexing, noindexHosts: hosts }, host)}
            </pre>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {ALWAYS_PRIVATE.join(", ")} are always private: accounts and bookings never appear in search.
            </p>
          </CardBody>
        </Card>
        <Button onClick={submit} loading={save.isPending} disabled={!dirty}>
          <Save aria-hidden="true" />
          Save changes
        </Button>
      </aside>
    </div>
  );
}

export function Indexing() {
  const { data, isPending, error } = useSeoSettings();
  if (error instanceof ApiPendingError) return <ApiPendingNotice what="Indexing settings" />;
  if (isPending || !data) return <Skeleton className="h-96 rounded-xl" />;
  return <IndexingEditor settings={data} />;
}
