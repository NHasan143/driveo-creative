"use client";

import { Globe, Monitor, Smartphone } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/admin/lib/content/types";
import { cn } from "@/admin/lib/cn";

/** Public host shown in previews. Uses the live site's address when it is configured. */
export function previewHost() {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    return url ? new URL(url).host : "driveoexclusive.com";
  } catch {
    return "driveoexclusive.com";
  }
}

const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

interface PreviewProps {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}

/** Approximates a Google result on desktop or phone, including where long text is cut off. */
export function SerpPreview({ locale, path, title, description }: PreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const host = previewHost();
  const crumbs = path.split("/").filter(Boolean);

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">Google preview</p>
        <div role="group" aria-label="Preview device" className="inline-flex rounded-lg border border-border p-0.5">
          {(["desktop", "mobile"] as const).map((option) => {
            const Icon = option === "desktop" ? Monitor : Smartphone;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={device === option}
                aria-label={option === "desktop" ? "Desktop" : "Phone"}
                onClick={() => setDevice(option)}
                className={cn(
                  "grid size-7 cursor-pointer place-items-center rounded-md transition-colors",
                  device === option ? "bg-surface-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-3.5" />
              </button>
            );
          })}
        </div>
      </div>
      <div
        className={cn(
          "rounded-xl border border-border bg-white p-4 font-[arial,sans-serif] text-[#202124] dark:bg-[#202124] dark:text-[#e8eaed]",
          device === "mobile" && "max-w-[22rem]",
        )}
        dir={dirOf(locale)}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f1f3f4] dark:bg-[#303134]">
            <Globe aria-hidden="true" className="size-3.5 text-[#5f6368]" />
          </span>
          <span className="min-w-0 leading-tight" dir="ltr">
            <span className="block truncate text-sm">Driveo Exclusive</span>
            <span className="block truncate text-xs text-[#4d5156] dark:text-[#bdc1c6]">
              https://{host}
              {crumbs.map((crumb) => ` › ${crumb}`)}
            </span>
          </span>
        </div>
        <p
          className={cn(
            "mt-2 leading-snug text-[#1a0dab] dark:text-[#99c3ff]",
            device === "desktop" ? "line-clamp-1 text-xl" : "line-clamp-2 text-lg",
          )}
        >
          {title || "Page title"}
        </p>
        <p className={cn("mt-1 text-sm leading-relaxed text-[#4d5156] dark:text-[#bdc1c6]", device === "desktop" ? "line-clamp-2" : "line-clamp-3")}>
          {description || "Add a description so searchers know what the page offers."}
        </p>
      </div>
    </div>
  );
}

/** How the page looks when shared on WhatsApp, LinkedIn, Facebook or X. */
export function SocialPreview({ locale, title, description, image }: Omit<PreviewProps, "path"> & { image: string }) {
  const host = previewHost();
  return (
    <div className="grid gap-2">
      <p className="text-xs font-semibold text-muted-foreground">Shared-link preview</p>
      <div className="max-w-md overflow-hidden rounded-xl border border-border bg-surface" dir={dirOf(locale)}>
        <div className="relative aspect-[1200/630] bg-surface-muted">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- may be a local data URL
            <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">No image: the site default is used</span>
          )}
        </div>
        <div className="grid gap-0.5 border-t border-border bg-surface-muted/60 px-3.5 py-3">
          <span className="text-[0.7rem] tracking-wide text-muted-foreground uppercase" dir="ltr">
            {host}
          </span>
          <span className="line-clamp-1 text-sm font-bold text-foreground">{title || "Page title"}</span>
          <span className="line-clamp-2 text-xs text-muted-foreground">{description}</span>
        </div>
      </div>
    </div>
  );
}
