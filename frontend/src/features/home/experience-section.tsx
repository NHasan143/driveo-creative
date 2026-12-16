import Image from "next/image";
import { Lede, SectionHeader } from "@/components/marketing/heading";
import { SwipeRail } from "@/components/marketing/swipe-rail";
import type { Dictionary } from "@/i18n/get-dictionary";

const IMAGES = ["/media/v2/home/exp-welcome.jpg", "/media/v2/home/exp-cabin.jpg", "/media/v2/home/exp-charged.jpg"];

/**
 * "The Experience": large photographs with a dark caption panel. On desktop the
 * cards are sticky and stack over each other as the page scrolls; phones swipe.
 */
export function ExperienceSection({ copy }: { copy: Dictionary["site"]["home"]["experience"] }) {
  return (
    <section className="bg-white py-14 xl:py-[4.6875rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={copy.label} lead={copy.lead} accent={copy.accent} stacked aside={<Lede>{copy.intro}</Lede>} />

        <SwipeRail className="lg:flex-col lg:gap-8 lg:snap-none">
          {copy.items.map((item, index) => (
            <article
              key={item.title}
              className="relative w-[85%] overflow-hidden rounded-[1.25rem] bg-char sm:w-[24rem] lg:sticky lg:w-auto lg:shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
              style={{ top: `calc(var(--header-height) + ${1.5 + index * 1.25}rem)` }}
            >
              <div className="relative aspect-[300/250] lg:aspect-[1315/695]">
                <Image src={IMAGES[index]} alt={item.alt} fill sizes="(min-width: 1024px) 92vw, 85vw" className="object-cover" />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-[radial-gradient(80%_120%_at_50%_0%,rgba(90,68,30,0.85)_0%,rgba(18,17,16,0.92)_70%)] px-5 py-6 lg:inset-x-auto lg:left-1/2 lg:w-[33rem] lg:-translate-x-1/2 lg:items-center lg:px-6 lg:py-12 lg:text-center">
                <h3 className="font-display text-xl leading-[1.2] font-semibold text-white xl:text-[2rem]">{item.title}</h3>
                <p className="text-sm leading-[1.6] text-[#e8e1d6] xl:text-[0.9375rem]">{item.copy}</p>
              </div>
            </article>
          ))}
        </SwipeRail>
      </div>
    </section>
  );
}
