"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { ScoreRing, SeverityIcon, toneOf } from "@/admin/components/seo/score";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { useTitleTemplate } from "@/admin/components/seo/use-title-template";
import { Card, CardBody, CardHeader, Skeleton } from "@/admin/components/ui/primitives";
import { auditSite } from "@/admin/lib/seo/audit";

/** Dashboard summary of the site's SEO: the score and the most important fixes. */
export function DashboardSeo() {
  const { subjects, isPending, pendingError } = useSiteSubjects();
  const template = useTitleTemplate();
  const audit = useMemo(() => auditSite(subjects, template), [subjects, template]);

  if (pendingError) return null;
  if (isPending) return <Skeleton className="h-48 rounded-xl" />;

  // One row per page and problem, ignoring which languages it affects.
  const seen = new Set<string>();
  const top = audit.issues.filter((issue) => {
    const key = `${issue.subject.id}:${issue.check.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <Card>
      <CardHeader
        title="SEO health"
        actions={
          <Link href="/admin/seo" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            Open SEO
            <ArrowRight aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
          </Link>
        }
      />
      <CardBody className="gap-4">
        <div className="flex items-center gap-4">
          <ScoreRing score={audit.score} size={64} label="Site SEO score" />
          <div>
            <p className="text-sm font-bold">
              {toneOf(audit.score) === "success" ? "In good shape" : toneOf(audit.score) === "warning" ? "Room to improve" : "Needs attention"}
            </p>
            <p className="text-xs text-muted-foreground">
              {audit.errors} to fix · {audit.warnings} to improve
            </p>
          </div>
        </div>
        {top.length > 0 && (
          <ul className="grid gap-1">
            {top.slice(0, 4).map(({ subject, check }) => (
              <li key={`${subject.id}-${check.id}`}>
                <Link href={subject.editHref} className="flex items-start gap-2.5 rounded-lg p-2 text-xs transition-colors hover:bg-surface-muted">
                  <SeverityIcon severity={check.severity} className="mt-px size-3.5" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{check.label}</span>
                    <span className="block truncate text-muted-foreground">{subject.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
