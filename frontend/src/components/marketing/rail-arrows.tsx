import { ArrowRightLargeIcon } from "@/components/icons/design-icons";
import { cn } from "@/lib/cn";

interface RailArrowsProps {
  labels: { previous: string; next: string };
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  className?: string;
}

/** The pair of round arrows from the design: cream "previous", ink "next". */
export function RailArrows({ labels, canPrevious, canNext, onPrevious, onNext, className }: RailArrowsProps) {
  const base =
    "grid size-10 place-items-center rounded-full transition-[background-color,opacity,transform] duration-200 hover:-translate-y-px disabled:pointer-events-none disabled:opacity-60 xl:size-12";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        aria-label={labels.previous}
        disabled={!canPrevious}
        onClick={onPrevious}
        className={cn(base, "bg-cream-border text-ink hover:bg-line-warm")}
      >
        <ArrowRightLargeIcon className="size-5 rotate-180 xl:size-6 rtl:rotate-0" />
      </button>
      <button
        type="button"
        aria-label={labels.next}
        disabled={!canNext}
        onClick={onNext}
        className={cn(base, "bg-ink text-white hover:bg-[#2a251e]")}
      >
        <ArrowRightLargeIcon className="size-5 xl:size-6 rtl:rotate-180" />
      </button>
    </div>
  );
}
