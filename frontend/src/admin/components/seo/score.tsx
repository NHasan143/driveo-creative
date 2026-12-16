import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Severity } from "@/admin/lib/seo/audit";
import { cn } from "@/admin/lib/cn";

const TONE = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
} as const;

export function toneOf(score: number): keyof typeof TONE {
  return score >= 85 ? "success" : score >= 60 ? "warning" : "danger";
}

/** Circular 0–100 score, coloured green / amber / red. */
export function ScoreRing({ score, size = 56, label = "SEO score" }: { score: number; size?: number; label?: string }) {
  const stroke = Math.max(4, Math.round(size / 11));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const tone = toneOf(score);
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", TONE[tone])} style={{ width: size, height: size }} role="img" aria-label={`${label}: ${score} out of 100`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute font-bold text-foreground tabular-nums" style={{ fontSize: size * 0.3 }}>
        {score}
      </span>
    </span>
  );
}

export function SeverityIcon({ severity, className }: { severity: Severity; className?: string }) {
  if (severity === "error") return <AlertCircle aria-label="Problem" className={cn("size-4 shrink-0 text-danger", className)} />;
  if (severity === "warning") return <AlertTriangle aria-label="Improve" className={cn("size-4 shrink-0 text-warning", className)} />;
  return <CheckCircle2 aria-label="Good" className={cn("size-4 shrink-0 text-success", className)} />;
}
