"use client";

import { CircleHelp } from "lucide-react";
import { useState } from "react";
import { CollectionList } from "@/admin/components/content/collection-list";
import { Select } from "@/admin/components/ui/input";
import { useFaqPageOptions } from "./faq-pages";
import { duplicateFaq } from "./faq-schema";

export function FaqsList() {
  const options = useFaqPageOptions();
  const label = new Map(options.map((option) => [option.id, option.label]));
  const [page, setPage] = useState("all");

  return (
    <>
      <div className="mb-3 flex items-center gap-3">
        <label htmlFor="faq-page" className="text-xs font-semibold text-muted-foreground">
          Page
        </label>
        <div className="w-60">
          <Select id="faq-page" value={page} onChange={(event) => setPage(event.target.value)}>
            <option value="all">All pages</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <CollectionList
        collection="faqs"
        noun="question"
        basePath="/admin/faqs"
        emptyIcon={<CircleHelp />}
        emptyDescription="Questions appear in the FAQ sections of the pages you choose."
        searchText={(faq) => `${faq.question.en} ${faq.answer.en}`}
        displayName={(faq) => faq.question.en || "Untitled question"}
        duplicate={duplicateFaq}
        filter={page === "all" ? undefined : (faq) => faq.pageKeys.includes(page)}
        extraColumn={{
          label: "Shown on",
          render: (faq) => <span className="line-clamp-1 text-xs">{faq.pageKeys.map((key) => label.get(key) ?? key).join(", ")}</span>,
        }}
        renderPrimary={(faq) => (
          <span className="block min-w-0">
            <span className="block truncate font-semibold text-foreground group-hover:text-primary">{faq.question.en || "Untitled question"}</span>
            <span className="block truncate text-xs text-muted-foreground">{faq.answer.en}</span>
          </span>
        )}
      />
    </>
  );
}
