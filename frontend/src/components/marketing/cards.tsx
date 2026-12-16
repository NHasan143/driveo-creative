import Image from "next/image";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { CheckIcon } from "@/components/icons/design-icons";
import { cn } from "@/lib/cn";

export interface ImageCardItem {
  title: string;
  copy: string;
  image: string;
  alt?: string;
}

/** Photo card: rounded image, serif title and a short paragraph ("Why choose us", occasions, ways to work). */
export function ImageCard({ item, number, className, imageClassName }: { item: ImageCardItem; number?: number; className?: string; imageClassName?: string }) {
  return (
    <article className={cn("flex flex-col gap-4 xl:gap-5", className)}>
      <div className={cn("relative aspect-[312/275] overflow-hidden rounded-[1.25rem] bg-hairline", imageClassName)}>
        <Image
          src={item.image}
          alt={item.alt ?? ""}
          fill
          sizes="(min-width: 1024px) 25vw, 80vw"
          className="object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg leading-[1.25] font-semibold text-char xl:text-xl">
          {number !== undefined && <span className="me-1.5 text-amber-text">{String(number).padStart(2, "0")}.</span>}
          {item.title}
        </h3>
        <p className="text-[0.9375rem] leading-[1.55] text-stone-text">{item.copy}</p>
      </div>
    </article>
  );
}

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface IconCardItem {
  title: string;
  copy: string;
}

/** White card with an icon (or number) beside a serif title and grey text, on the sand bands. */
export function IconCard({
  item,
  icon,
  iconSrc,
  marker,
  className,
}: {
  item: IconCardItem;
  icon?: Icon;
  /** An SVG exported from the design. */
  iconSrc?: string;
  /** Text instead of an icon, e.g. "1". */
  marker?: string;
  className?: string;
}) {
  const Glyph = icon;
  return (
    <article
      className={cn(
        "flex flex-col gap-6 rounded-[1.25rem] border border-hairline bg-white p-6 shadow-[0_4px_16px_rgba(18,17,16,0.04)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(18,17,16,0.08)] xl:min-h-[12.5rem] xl:gap-10",
        className,
      )}
    >
      <div className={cn("flex gap-3", marker ? "flex-col" : "items-center")}>
        {Glyph && <Glyph aria-hidden="true" className="size-6 shrink-0 text-copper" strokeWidth={1.5} />}
        {iconSrc && <Image src={iconSrc} alt="" width={24} height={24} className="size-6 shrink-0" />}
        {marker && <span className="font-display text-2xl leading-none font-medium text-copper">{marker}</span>}
        <h3 className="font-display text-lg leading-[1.25] font-semibold text-char xl:text-xl">{item.title}</h3>
      </div>
      <p className="text-[0.9375rem] leading-[1.55] text-stone-text">{item.copy}</p>
    </article>
  );
}

export interface CheckItem {
  label: string;
  text: string;
}

/** Check marks with a bold lead-in ("Transparent fares: …"). */
export function CheckList({ items, title, className, tone = "light" }: { items: CheckItem[]; title?: string; className?: string; tone?: "light" | "dark" }) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {title && <p className="text-base leading-[1.2] font-bold text-amber-text uppercase xl:text-lg">{title}</p>}
      <ul className="flex flex-col gap-3.5">
        {items.map((item) => (
          <li key={item.label} className="flex gap-2">
            <CheckIcon aria-hidden="true" className={cn("mt-1 size-3.5 shrink-0", tone === "dark" ? "text-gold" : "text-char")} />
            <p className={cn("text-[0.9375rem] leading-[1.55]", tone === "dark" ? "text-[#d9d2c7]" : "text-stone-text")}>
              <strong className={cn("font-semibold", tone === "dark" ? "text-white" : "text-char")}>{item.label}:</strong> {item.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Rounded photograph used beside text blocks. */
export function Photo({ src, alt, className, sizes = "(min-width: 1024px) 50vw, 100vw", priority }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[1.25rem] bg-hairline", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

/** Section wrapper with the V2 vertical rhythm. */
export function Band({ children, className, id, tone = "white" }: { children: ReactNode; className?: string; id?: string; tone?: "white" | "sand" | "dark" }) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 py-14 xl:py-[4.375rem]",
        tone === "sand" && "bg-sand-grain",
        tone === "dark" && "bg-char text-white",
        tone === "white" && "bg-white",
        className,
      )}
    >
      <div className="site-shell">{children}</div>
    </section>
  );
}
