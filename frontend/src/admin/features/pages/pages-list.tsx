"use client";

import { FileText, ImageIcon } from "lucide-react";
import Link from "next/link";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { TranslationDots } from "@/admin/components/content/translation-dots";
import { ScoreRing } from "@/admin/components/seo/score";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { useTitleTemplate } from "@/admin/components/seo/use-title-template";
import { Badge, Card, EmptyState, Skeleton } from "@/admin/components/ui/primitives";
import { useCollection } from "@/admin/lib/content/hooks";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { LOCALES, PAGE_GROUP_LABELS, PAGE_GROUPS } from "@/admin/lib/content/types";
import { auditSubject, effectiveTitle, pageSubject } from "@/admin/lib/seo/audit";
import { formatRelative } from "@/admin/lib/format";

/** The website's fixed pages, grouped by section, with each page's SEO score. */
export function PagesList() {
  const { data: pages, isPending, error } = useCollection("pages");
  const { subjects } = useSiteSubjects();
  const template = useTitleTemplate();

  if (error instanceof ApiPendingError) return <ApiPendingNotice what="Pages" />;
  if (isPending || !pages) {
    return (
      <Card className="divide-y divide-border">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="size-12 rounded-lg" />
            <Skeleton className="h-4 w-64" />
          </div>
        ))}
      </Card>
    );
  }
  if (pages.length === 0) {
    return (
      <Card>
        <EmptyState icon={<FileText />} title="No pages" description="The website's pages appear here." />
      </Card>
    );
  }

  return (
    <div className="grid gap-6">
      {PAGE_GROUPS.map((group) => {
        const inGroup = pages.filter((page) => page.group === group);
        if (inGroup.length === 0) return null;
        return (
          <section key={group} aria-labelledby={`group-${group}`}>
            <h2 id={`group-${group}`} className="mb-2 text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
              {PAGE_GROUP_LABELS[group]}
            </h2>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-border">
                {inGroup.map((page) => {
                  const subject = pageSubject(page);
                  const score = Math.round(
                    LOCALES.reduce((sum, locale) => sum + auditSubject(subject, locale, template, subjects).score, 0) / LOCALES.length,
                  );
                  return (
                    <li key={page.id}>
                      <Link href={`/admin/pages/${page.id}`} className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-muted/40">
                        <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-muted text-muted-foreground">
                          {page.hero.image ? (
                            // eslint-disable-next-line @next/next/no-img-element -- may be a local data URL
                            <img src={page.hero.image} alt="" className="size-full object-cover" />
                          ) : (
                            <ImageIcon aria-hidden="true" className="size-4" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate font-semibold text-foreground group-hover:text-primary">{page.name}</span>
                            {page.seo.noindex && <Badge tone="warning">Hidden from search</Badge>}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            <span dir="ltr">{page.path}</span> · {effectiveTitle(subject, "en", template).text}
                          </span>
                        </span>
                        <span className="hidden lg:block">
                          <TranslationDots record={page} />
                        </span>
                        <span className="hidden w-24 text-xs text-muted-foreground xl:block">{formatRelative(page.updatedAt)}</span>
                        <ScoreRing score={score} size={40} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        );
      })}
    </div>
  );
}
