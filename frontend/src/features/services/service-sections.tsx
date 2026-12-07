import { CheckList, ImageCard, Photo, type CheckItem, type ImageCardItem } from "@/components/marketing/cards";
import { SectionHeader, SectionLabel } from "@/components/marketing/heading";
import { SwipeRail } from "@/components/marketing/swipe-rail";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/cn";

interface SplitIntroProps {
  label: string;
  title: string;
  body: string;
  benefitsTitle: string;
  benefits: CheckItem[];
  image: string;
  imageAlt: string;
}

/** Label and title, then a square photo beside the paragraph and its "Key Benefits" checks (Hourly, City to City). */
export function SplitIntro({ label, title, body, benefitsTitle, benefits, image, imageAlt }: SplitIntroProps) {
  return (
    <section className="bg-white py-14 xl:pt-[6.25rem] xl:pb-[4.375rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={label} lead={title} />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-[6.5rem]">
          <Photo src={image} alt={imageAlt} className="aspect-square w-full lg:w-[33.4375rem] lg:shrink-0" sizes="(min-width: 1024px) 535px, 100vw" />
          <div className="flex flex-col gap-8">
            <p className="text-base leading-[1.65] text-stone-text xl:text-lg">{body}</p>
            {benefits.length > 0 && <CheckList title={benefitsTitle} items={benefits} />}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A row of photo cards on the sand band ("Perfect for Every Occasion", "Three Ways to Work With Us"). */
export function ImageCardBand({
  label,
  title,
  items,
  tone = "sand",
  id,
  columns = 4,
}: {
  label: string;
  title: string;
  items: ImageCardItem[];
  tone?: "sand" | "white";
  id?: string;
  columns?: 3 | 4;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 py-14 xl:py-[4.375rem]", tone === "sand" ? "bg-sand-grain" : "bg-white")}>
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={label} lead={title} />
        <SwipeRail className={cn("lg:grid lg:gap-6", columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {items.map((item) => (
            <ImageCard
              key={item.title}
              item={item}
              className="w-[82%] sm:w-[20rem] lg:w-auto"
              imageClassName={columns === 3 ? "aspect-[397/362]" : undefined}
            />
          ))}
        </SwipeRail>
      </div>
    </section>
  );
}

/** "Your journey, in four simple steps": photo cards numbered 01. to 04. */
export function StepsBand({ label, title, items, images, tone = "white" }: { label: string; title: string; items: { title: string; copy: string }[]; images: string[]; tone?: "white" | "sand" }) {
  return (
    <section className={cn("py-14 xl:py-[4.375rem]", tone === "sand" ? "bg-sand-grain" : "bg-white")}>
      <div className="site-shell flex flex-col gap-8 xl:gap-14">
        <SectionHeader label={label} lead={title} />
        <SwipeRail className="lg:grid lg:grid-cols-4 lg:gap-6">
          {items.map((step, index) => (
            <ImageCard
              key={step.title}
              number={index + 1}
              item={{ ...step, image: images[index % images.length] }}
              className="w-[82%] sm:w-[20rem] lg:w-auto"
              imageClassName="aspect-[312/349]"
            />
          ))}
        </SwipeRail>
      </div>
    </section>
  );
}

type AirportCopy = Dictionary["site"]["services"]["airport"];

/** "About airport transfers": the large two-tone paragraph, the three benefits, then two photographs. */
export function AirportAbout({ copy, benefitsTitle }: { copy: AirportCopy["about"]; benefitsTitle: string }) {
  return (
    <section className="bg-white py-14 xl:pt-[8.75rem] xl:pb-10">
      <div className="site-shell flex flex-col gap-10 xl:gap-[4.375rem]">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-0">
          <SectionLabel className="lg:w-[28rem] lg:shrink-0 lg:pt-2">{copy.label}</SectionLabel>
          <div className="flex flex-col gap-10 xl:gap-14">
            <p className="text-xl leading-[1.4] font-medium text-char xl:text-[1.625rem]">
              {copy.lead}
              <span className="text-ash">{copy.tail}</span>
            </p>
            <CheckList title={benefitsTitle} items={copy.benefits} className="max-w-[34rem]" />
          </div>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start xl:gap-8">
          <Photo src="/media/v2/airport/about-1.jpg" alt={copy.imageAlts[0]} className="aspect-[421/316] sm:w-[32%]" sizes="(min-width: 640px) 32vw, 100vw" />
          <Photo src="/media/v2/airport/about-2.jpg" alt={copy.imageAlts[1]} className="aspect-[868/485] sm:flex-1" sizes="(min-width: 640px) 66vw, 100vw" />
        </div>
      </div>
    </section>
  );
}

/** "Airports we serve": one white card per country, airports with their codes. */
export function AirportsBand({ copy }: { copy: AirportCopy["airports"] }) {
  return (
    <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={copy.label} lead={copy.title} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {copy.groups.map((group) => (
            <article key={group.country} className="flex min-w-0 flex-col rounded-[1.25rem] bg-white p-6 xl:min-h-[30rem] xl:p-8">
              <h3 className="font-display text-2xl leading-[1.2] font-medium break-words text-char sm:text-[1.75rem] xl:text-[2rem]">{group.country}</h3>
              <span aria-hidden="true" className="mt-3 block h-0.5 w-16 bg-amber-text" />
              <ul className="mt-6">
                {group.items.map((airport) => (
                  <li key={airport.code} className="flex items-center justify-between gap-4 border-b border-hairline py-3.5 text-[0.9375rem] font-medium text-char xl:text-base">
                    {airport.name}
                    <span className="rounded-full border border-tag-border px-2 py-0.5 text-sm font-semibold text-amber-text">{airport.code}</span>
                  </li>
                ))}
              </ul>
              {group.note && <p className="mt-4 text-sm text-ash">{group.note}</p>}
              <p className="mt-auto flex items-center gap-2 pt-8 text-sm text-stone-text">
                <span aria-hidden="true" className="size-2 rounded-full bg-gold" />
                {copy.footnote}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

type CityCopy = Dictionary["site"]["services"]["city"];

/** "Popular routes": an ink header row over striped rows; scrolls sideways on narrow phones. */
export function RoutesTable({ copy }: { copy: CityCopy["routes"] }) {
  return (
    <section className="bg-white py-14 xl:py-[4.375rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={copy.label} lead={copy.title} />
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-[40rem] border-collapse overflow-hidden rounded-xl text-start text-[0.9375rem]">
            <thead>
              <tr className="bg-char text-white">
                {copy.columns.map((column) => (
                  <th key={column} scope="col" className="px-5 py-4 text-start text-sm font-bold uppercase xl:px-6">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row, index) => (
                <tr key={row.route} className={index % 2 ? "bg-sandstone" : "bg-white"}>
                  <th scope="row" className="px-5 py-4 text-start font-medium text-char xl:px-6">{row.route}</th>
                  <td className="px-5 py-4 text-stone-text xl:px-6">{row.time}</td>
                  <td className="px-5 py-4 text-stone-text xl:px-6">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
