import { Info } from "lucide-react";
import { Photo } from "@/components/marketing/cards";
import { Lede, SectionHeader } from "@/components/marketing/heading";
import { PageHero } from "@/components/marketing/page-hero";
import type { Dictionary } from "@/i18n/get-dictionary";
import { DreamCard, TourCard } from "./tour-cards";

type ToursCopy = Dictionary["site"]["tours"];
type ListCopy = ToursCopy["national"] | ToursCopy["international"];

interface TourListPageProps {
  tours: ToursCopy;
  list: ListCopy;
  heroImage: string;
  dreamImage: string;
  /** The photographs beside "About …": one large, optionally two small ones under the text. */
  about: { main: string; small?: [string, string] };
}

/** National Tours and International Tours: hero, the "About" block, then the dream card and every tour on sand. */
export function TourListPage({ tours, list, heroImage, dreamImage, about }: TourListPageProps) {
  const note = "note" in list.about ? list.about.note : undefined;
  const alts = list.about.imageAlts ?? [];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PageHero image={heroImage} imageAlt={list.hero.imageAlt} lead={list.hero.lead} accent={list.hero.accent} sub={list.hero.sub} />

      <section className="bg-white py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-10 lg:flex-row lg:items-stretch lg:gap-6">
          <div className="flex flex-col gap-6 lg:w-1/2">
            <SectionHeader label={list.about.label} lead={list.about.title} />
            <Lede>{list.about.body}</Lede>
            {note && (
              <p className="flex w-fit items-start gap-2 rounded-lg bg-hairline px-3 py-2 text-sm text-stone-text">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-text" strokeWidth={1.75} />
                {note}
              </p>
            )}
            {about.small && (
              <div className="mt-auto grid grid-cols-2 gap-5 pt-4">
                <Photo src={about.small[0]} alt={alts[1] ?? ""} className="aspect-[312/275]" sizes="(min-width: 1024px) 22vw, 45vw" />
                <Photo src={about.small[1]} alt={alts[2] ?? ""} className="aspect-[312/275]" sizes="(min-width: 1024px) 22vw, 45vw" />
              </div>
            )}
          </div>
          <Photo
            src={about.main}
            alt={alts[0] ?? ""}
            className={about.small ? "aspect-[646/550] lg:aspect-auto lg:w-1/2" : "aspect-[635/394] lg:w-1/2"}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
      </section>

      <section className="bg-sand-grain py-14 xl:py-[4.375rem]">
        <div className="site-shell flex flex-col gap-8 xl:gap-14">
          <SectionHeader label={tours.list.label} lead={list.title} aside={<Lede>{tours.list.intro}</Lede>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <DreamCard copy={tours.card} image={dreamImage} />
            {list.items.map((tour) => (
              <TourCard key={tour.title} tour={tour} copy={tours.card} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
