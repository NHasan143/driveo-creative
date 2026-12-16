"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useEditorTabs } from "@/admin/components/form/editor-tabs";
import { useFormLocale } from "@/admin/components/form/form-locale";
import { Card, CardBody, CardHeader } from "@/admin/components/ui/primitives";
import { LOCALE_LABELS } from "@/admin/lib/content/types";
import { auditSubject, type SeoSubject } from "@/admin/lib/seo/audit";
import { cn } from "@/admin/lib/cn";
import { ScoreRing, SeverityIcon } from "./score";
import { useTitleTemplate } from "./use-title-template";

/** Fields whose value is one string, not one per language. */
const SINGLE_VALUE_FIELDS = /(ogImage|canonical|noindex)$/;

/**
 * Live SEO checks for the record being edited, in the language being edited.
 * Each issue links to the field that fixes it.
 */
export function SeoChecksCard({ subject, others }: { subject: SeoSubject; others: SeoSubject[] }) {
  const locale = useFormLocale();
  const template = useTitleTemplate();
  const tabs = useEditorTabs();
  const { setFocus } = useFormContext();
  const [showPassed, setShowPassed] = useState(false);
  const audit = auditSubject(subject, locale, template, others);
  const problems = audit.checks.filter((check) => check.severity !== "pass");
  const passed = audit.checks.filter((check) => check.severity === "pass");

  function jump(field: string | undefined) {
    if (!field) return;
    tabs?.setTab("seo");
    const path = SINGLE_VALUE_FIELDS.test(field) ? field : `${field}.${locale}`;
    // Wait for the tab to show before focusing.
    setTimeout(() => setFocus(path as never), 60);
  }

  return (
    <Card>
      <CardHeader title="SEO checks" description={`${LOCALE_LABELS[locale]} version`} />
      <CardBody className="gap-4">
        <div className="flex items-center gap-4">
          <ScoreRing score={audit.score} />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {audit.errors === 0 && audit.warnings === 0
              ? "Everything looks good."
              : `${audit.errors ? `${audit.errors} to fix` : ""}${audit.errors && audit.warnings ? " · " : ""}${audit.warnings ? `${audit.warnings} to improve` : ""}`}
          </p>
        </div>

        {problems.length > 0 && (
          <ul className="grid gap-1">
            {problems.map((check) => (
              <li key={check.id}>
                <button
                  type="button"
                  disabled={!check.field}
                  onClick={() => jump(check.field)}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg p-2 text-start transition-colors hover:bg-surface-muted disabled:cursor-default disabled:hover:bg-transparent"
                >
                  <SeverityIcon severity={check.severity} className="mt-0.5" />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-foreground">{check.label}</span>
                    {check.detail && <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{check.detail}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {passed.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={showPassed}
              onClick={() => setShowPassed((value) => !value)}
              className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform", showPassed && "rotate-180")} />
              {passed.length} passed
            </button>
            {showPassed && (
              <ul className="mt-2 grid gap-1.5">
                {passed.map((check) => (
                  <li key={check.id} className="flex items-start gap-2.5 px-2 text-xs text-muted-foreground">
                    <SeverityIcon severity="pass" className="mt-px size-3.5" />
                    {check.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
