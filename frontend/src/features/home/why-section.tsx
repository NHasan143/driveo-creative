import { ImageCard } from "@/components/marketing/cards";
import { Lede, SectionHeader } from "@/components/marketing/heading";
import { SwipeRail } from "@/components/marketing/swipe-rail";
import type { Dictionary } from "@/i18n/get-dictionary";

const IMAGES = [
  "/media/v2/home/why-know-how.jpg",
  "/media/v2/home/why-countries.jpg",
  "/media/v2/home/why-fleet.jpg",
  "/media/v2/home/why-pricing.jpg",
];

/** "Why choose us": four photo cards; a swipeable row on phones. */
export function WhySection({ copy }: { copy: Dictionary["site"]["home"]["why"] }) {
  return (
    <section id="about" className="scroll-mt-24 bg-white py-14 xl:py-[4.6875rem]">
      <div className="site-shell flex flex-col gap-8 xl:gap-12">
        <SectionHeader label={copy.label} lead={copy.lead} accent={copy.accent} aside={<Lede>{copy.intro}</Lede>} />
        <SwipeRail className="lg:grid lg:grid-cols-4 lg:gap-6">
          {copy.items.map((item, index) => (
            <ImageCard key={item.title} item={{ ...item, image: IMAGES[index] }} className="w-[82%] sm:w-[20rem] lg:w-auto" />
          ))}
        </SwipeRail>
      </div>
    </section>
  );
}
