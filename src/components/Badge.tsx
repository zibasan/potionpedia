import type { ReactNode } from "react";

type BadgeTone = "neutral" | "teal" | "copper" | "success" | "warning" | "error";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  mono?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-outline-variant bg-surface-mid text-text-secondary",
  teal: "border-accent-primary/40 bg-accent-primary/10 text-accent-primary",
  copper: "border-accent-secondary/40 bg-accent-secondary/10 text-accent-secondary",
  success: "border-status-success/50 bg-status-success/15 text-[#7de0a0]",
  warning: "border-status-warning/50 bg-status-warning/15 text-[#f2a66e]",
  error: "border-status-error/40 bg-status-error/10 text-status-error",
};

export function Badge({ children, tone = "neutral", mono = false, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 text-[12px] font-bold leading-[14px] whitespace-nowrap ${
        mono ? "font-mono-num font-semibold" : ""
      } ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
