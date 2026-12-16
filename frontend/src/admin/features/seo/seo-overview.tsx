"use client";

import { ArrowRight, FileSearch, Network, Signpost } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { ScoreRing, SeverityIcon, toneOf } from "@/admin/components/seo/score";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { useTitleTemplate } from "@/admin/components/seo/use-title-template";
import { Button } from "@/admin/components/ui/button";
import { Badge, Card, CardBody, CardHeader, Skeleton } from "@/admin/components/ui/primitives";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/admin/lib/content/types";
import { auditSite, type SiteIssue } from "@/admin/lib/seo/audit";
import { useRedirects, useSeoSettings } from "@/admin/lib/seo/hooks";
import { cn } from "@/admin/lib/cn";

const KIND_LABELS = { page: "Page", service: "Service", tour: "Tour" } as const;

/** Groups the same problem on the same page across languages into one row. */
function groupIssues(issues: SiteIssue[]) {
  const groups = new Map<string, { issue: SiteIssue; locales: Locale[] }>();
  for (const issue of issues) {
    const key = `${issue.subject.id}:${issue.check.id}`;
    const group = groups.get(key);
    if (group) group.locales.push(issue.locale);
    else groups.set(key, { issue, locales: [issue.locale] });
  }
  return [...groups.values()];
}

function ToolLink({ href, icon: Icon, title, detail }: { href: string; icon: typeof FileSearch; title: string; detail: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-primary/40">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{detail}</span>
      </span>
      <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
    </Link>
  );
}

export function SeoOverview() {
  const { subjects, isPending, pendingError } = useSiteSubjects();
  const template = useTitleTemplate();
  const settings = useSeoSettings();
  const redirects = useRedirects();
  const [severity, setSeverity] = useState<"all" | "error" | "warning">("all");

  const audit = useMemo(() => auditSite(subjects, template), [subjects, template]);
  const grouped = useMemo(
    () => groupIssues(audit.issues).filter(({ issue }) => severity === "all" || issue.check.severity === severity),
    [audit.issues, severity],
  );

  if (pendingError instanceof ApiPendingError) return <ApiPendingNotice what="SEO checks" />;
  if (isPending) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const live = subjects.filter((subject) => subject.published);
  const hidden = live.filter((subject) => subject.seo.noindex).length;
  const indexingOff = settings.data && !settings.data.indexing.allowIndexing;

  return (
    <div className="grid gap-6">
      {indexingOff && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-soft p-4">
          <p className="text-sm font-semibold text-danger">Search engines are blocked for the whole site.</p>
          <Button variant="secondary" size="sm" asChild>
            <Link href="/admin/seo/indexing">Review indexing</Link>
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <Card>
          <CardBody className="flex items-center gap-5">
            <ScoreRing score={audit.score} size={104} label="Site SEO score" />
            <div className="grid gap-1">
              <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">Site score</p>
              <p className="font-display text-2xl font-medium">
                {toneOf(audit.score) === "success" ? "In good shape" : toneOf(audit.score) === "warning" ? "Room to improve" : "Needs attention"}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {live.length} published pages checked in {LOCALES.length} languages.
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {LOCALES.map((locale) => (
              <div key={locale} className="flex items-center gap-3">
                <ScoreRing score={audit.scoreByLocale[locale]} size={44} label={`${LOCALE_LABELS[locale]} score`} />
                <span className="text-sm font-semibold" lang={locale}>
                  {LOCALE_LABELS[locale]}
                </span>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-4">
              <Badge tone="danger" dot>
                {audit.errors} to fix
              </Badge>
              <Badge tone="warning" dot>
                {audit.warnings} to improve
              </Badge>
              {hidden > 0 && <Badge>{hidden} hidden from search</Badge>}
              <Badge tone="neutral">{redirects.data?.filter((redirect) => redirect.enabled).length ?? 0} active redirects</Badge>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <ToolLink href="/admin/seo/search-appearance" icon={FileSearch} title="Search appearance" detail="Every page's title and description" />
        <ToolLink href="/admin/seo/redirects" icon={Signpost} title="Redirects" detail="Send old addresses to new pages" />
        <ToolLink href="/admin/seo/indexing" icon={Network} title="Sitemap & indexing" detail="What search engines can see" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="What to fix next"
          description="Problems first. Fixing one usually lifts the score in every language."
          actions={
            <div role="group" aria-label="Show" className="inline-flex rounded-lg border border-border p-0.5">
              {(["all", "error", "warning"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={severity === option}
                  onClick={() => setSeverity(option)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                    severity === option ? "bg-surface-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option === "all" ? "All" : option === "error" ? "To fix" : "To improve"}
                </button>
              ))}
            </div>
          }
        />
        {grouped.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">Nothing to show. Nice work.</p>
        ) : (
          <ul className="divide-y divide-border">
            {grouped.slice(0, 60).map(({ issue, locales }) => (
              <li key={`${issue.subject.id}-${issue.check.id}`}>
                <Link href={issue.subject.editHref} className="group flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface-muted/40">
                  <SeverityIcon severity={issue.check.severity} className="mt-0.5" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold group-hover:text-primary">{issue.check.label}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {KIND_LABELS[issue.subject.kind]} · {issue.subject.name}
                      {issue.check.detail ? ` · ${issue.check.detail}` : ""}
                    </span>
                  </span>
                  <span className="hidden shrink-0 gap-1 sm:flex">
                    {locales.length === LOCALES.length ? (
                      <Badge>All languages</Badge>
                    ) : (
                      locales.map((locale) => (
                        <span key={locale} className="rounded bg-surface-muted px-1 text-[0.625rem] leading-4 font-bold text-muted-foreground uppercase">
                          {locale}
                        </span>
                      ))
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {grouped.length > 60 && (
          <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">Showing the first 60 of {grouped.length}.</p>
        )}
      </Card>
    </div>
  );
}
