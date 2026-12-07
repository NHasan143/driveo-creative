import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "light" | "dark";
/** `italic`: Cormorant Garamond italic (most titles). `muted`: same serif in brown (FAQ). `plain`: one colour. */
type AccentStyle = "italic" | "muted" | "plain";

/** Small uppercase amber label above a section title. */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("section-label", className)}>{children}</p>;
}

interface HeadingProps {
  lead: ReactNode;
  accent?: ReactNode;
  accentStyle?: AccentStyle;
  /** Put the accent on its own line. */
  stacked?: boolean;
  tone?: Tone;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/** Source Serif title with an optional accent continuation. */
export function Heading({ lead, accent, accentStyle = "italic", stacked = false, tone = "light", as: Tag = "h2", className }: HeadingProps) {
  return (
    <Tag className={cn("section-title", tone === "dark" && "section-title-light", className)}>
      {lead}
      {accent && (
        <>
          {stacked ? <br /> : " "}
          <span className={accentStyle === "italic" ? "accent-italic" : accentStyle === "muted" ? "accent" : undefined}>{accent}</span>
        </>
      )}
    </Tag>
  );
}

interface SectionHeaderProps extends Omit<HeadingProps, "className"> {
  label?: ReactNode;
  /** Text (or controls) on the right of the title on wide screens, below it on phones. */
  aside?: ReactNode;
  align?: "start" | "center";
  className?: string;
  headingClassName?: string;
}

/** Label and title, with an optional paragraph beside them: the opening of most sections. */
export function SectionHeader({ label, aside, align = "start", className, headingClassName, ...heading }: SectionHeaderProps) {
  const intro = (
    <div className={cn("flex flex-col gap-3 xl:gap-4", align === "center" && "items-center text-center")}>
      {label && <SectionLabel>{label}</SectionLabel>}
      <Heading {...heading} className={headingClassName} />
    </div>
  );
  if (!aside) return <div className={className}>{intro}</div>;
  return (
    <div className={cn("flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16", className)}>
      {intro}
      <div className="lg:max-w-[33rem] lg:shrink-0 lg:pb-1">{aside}</div>
    </div>
  );
}

/** Body paragraph in the V2 grey. */
export function Lede({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[0.9375rem] leading-[1.6] text-stone-text xl:text-base", className)}>{children}</p>;
}
