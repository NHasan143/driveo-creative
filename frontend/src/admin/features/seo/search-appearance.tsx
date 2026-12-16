"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ApiPendingNotice } from "@/admin/components/content/api-pending";
import { ScoreRing } from "@/admin/components/seo/score";
import { useSiteSubjects } from "@/admin/components/seo/use-site-subjects";
import { useTitleTemplate } from "@/admin/components/seo/use-title-template";
import { Input, Select } from "@/admin/components/ui/input";
import { Badge, Card, EmptyState, Skeleton } from "@/admin/components/ui/primitives";
import { ApiPendingError } from "@/admin/lib/content/repository";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/admin/lib/content/types";
import {
  auditSubject,
  DESCRIPTION_RANGE,
  effectiveDescription,
  effectiveTitle,
  TITLE_RANGE,
  type SubjectKind,
} from "@/admin/lib/seo/audit";
import { cn } from "@/admin/lib/cn";

function Length({ value, range }: { value: number; range: { min: number; max: number } }) {
  const ok = value >= range.min && value <= range.max;
  return <span className={cn("tabular-nums", ok ? "text-success" : value === 0 ? "text-danger" : "text-warning")}>{value}</span>;
}

/** Every page's search title and description in one table, per language, with lengths and scores. */
export function SearchAppearance() {
  const { subjects, isPending, pendingError } = useSiteSubjects();
  const template = useTitleTemplate();
  const [locale, setLocale] = useState<Locale>("en");
  const [kind, setKind] = useState<"all" | SubjectKind>("all");
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return subjects
      .filter((subject) => kind === "all" || subject.kind === kind)
      .map((subject) => {
        const audit = auditSubject(subject, locale, template, subjects.filter((other) => other.published));
        return {
          subject,
          audit,
          title: effectiveTitle(subject, locale, template),
          description: effectiveDescription(subject, locale),
        };
      })
      .filter((row) => !onlyIssues || row.audit.errors + row.audit.warnings > 0)
      .filter((row) => !needle || `${row.subject.name} ${row.title.text} ${row.subject.path}`.toLowerCase().includes(needle));
  }, [subjects, kind, locale, template, onlyIssues, query]);

  if (pendingError instanceof ApiPendingError) return <ApiPendingNotice what="SEO checks" />;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages…" aria-label="Search pages" className="ps-9" />
        </div>
        <div className="w-40">
          <Select value={kind} onChange={(event) => setKind(event.target.value as typeof kind)} aria-label="Type">
            <option value="all">All types</option>
            <option value="page">Pages</option>
            <option value="service">Services</option>
            <option value="tour">Tours</option>
          </Select>
        </div>
        <div className="w-36">
          <Select value={locale} onChange={(event) => setLocale(event.target.value as Locale)} aria-label="Language">
            {LOCALES.map((code) => (
              <option key={code} value={code}>
                {LOCALE_LABELS[code]}
              </option>
            ))}
          </Select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-muted-foreground">
          <input type="checkbox" checked={onlyIssues} onChange={(event) => setOnlyIssues(event.target.checked)} className="size-4 accent-[var(--primary)]" />
          Only pages with issues
        </label>
      </div>

      <Card className="overflow-hidden">
        {isPending ? (
          <div className="grid gap-3 p-5">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-12" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={<Search />} title="No matches" description="Try another search or filter." />
        ) : (
          <table className="w-full border-collapse text-start">
            <thead className="hidden bg-surface-muted/60 text-xs font-semibold text-muted-foreground md:table-header-group">
              <tr>
                <th className="px-5 py-2.5 text-start font-semibold">Page</th>
                <th className="px-4 py-2.5 text-start font-semibold">How it appears in Google</th>
                <th className="hidden px-4 py-2.5 text-start font-semibold xl:table-cell">
                  <span className="sr-only">Lengths: </span>Title / description
                </th>
                <th className="w-16 px-4 py-2.5 text-start font-semibold">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ subject, audit, title, description }) => (
                <tr key={subject.id} className="group grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-4 py-3.5 hover:bg-surface-muted/40 md:table-row md:p-0">
                  <td className="min-w-0 md:w-56 md:px-5 md:py-3.5">
                    <Link href={subject.editHref} className="block rounded-md">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold group-hover:text-primary">{subject.name}</span>
                        {!subject.published && <Badge>Draft</Badge>}
                        {subject.seo.noindex && <Badge tone="warning">Hidden</Badge>}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground" dir="ltr">
                        {subject.path}
                      </span>
                    </Link>
                  </td>
                  <td className="col-span-2 min-w-0 md:px-4 md:py-3.5" dir={locale === "ar" ? "rtl" : "ltr"}>
                    <p className="line-clamp-1 text-sm text-[#1a0dab] dark:text-[#99c3ff]">
                      {title.text || <span className="text-danger">No title</span>}
                      {title.source === "fallback" && <span className="ms-2 text-[0.65rem] font-semibold text-warning">from heading</span>}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {description.text || <span className="text-danger">No description</span>}
                    </p>
                  </td>
                  <td className="hidden px-4 py-3.5 text-xs font-semibold xl:table-cell">
                    <Length value={title.text.length} range={TITLE_RANGE} /> <span className="text-muted-foreground">/</span>{" "}
                    <Length value={description.text.length} range={DESCRIPTION_RANGE} />
                  </td>
                  <td className="col-start-2 row-start-1 md:px-4 md:py-3.5">
                    <ScoreRing score={audit.score} size={40} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <p className="mt-3 text-xs text-muted-foreground">
        Good lengths: titles {TITLE_RANGE.min}–{TITLE_RANGE.max} characters, descriptions {DESCRIPTION_RANGE.min}–{DESCRIPTION_RANGE.max}. Click a page to edit it.
      </p>
    </>
  );
}
