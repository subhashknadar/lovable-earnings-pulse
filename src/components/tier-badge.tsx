import type { Tier } from "@/lib/mock-data";
import { Check, Zap, FileText } from "lucide-react";

interface Props {
  tier: Tier;
  size?: "xs" | "sm" | "md";
  variant?: "badge" | "pill";
}

const cfg: Record<Tier, { label: string; classes: string; Icon: typeof Check }> = {
  flash: {
    label: "Flash",
    classes:
      "border border-[var(--ey-yellow)] text-[var(--ey-charcoal)] bg-white",
    Icon: Zap,
  },
  summary: {
    label: "Summary",
    classes: "bg-[var(--ey-yellow)] text-[var(--ey-charcoal)] border border-[var(--ey-yellow)]",
    Icon: FileText,
  },
  final: {
    label: "Final",
    classes: "bg-[var(--validated)] text-[var(--validated-foreground)] border border-[var(--validated)]",
    Icon: Check,
  },
};

export function TierBadge({ tier, size = "sm" }: Props) {
  const c = cfg[tier];
  const sz =
    size === "xs"
      ? "text-[10px] px-1.5 py-0.5 gap-0.5"
      : size === "md"
      ? "text-xs px-2.5 py-1 gap-1.5"
      : "text-[11px] px-2 py-0.5 gap-1";
  const ic = size === "xs" ? "h-2.5 w-2.5" : size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wide ${sz} ${c.classes}`}
    >
      <c.Icon className={ic} strokeWidth={2.5} />
      {c.label}
    </span>
  );
}
