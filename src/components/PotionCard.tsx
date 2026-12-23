import { Link } from "react-router-dom";
import { CATEGORY_LABELS, type Potion, type PotionForm } from "../data/types";
import { Badge } from "./Badge";
import { ItemIcon } from "./ItemIcon";

interface PotionCardProps {
  potion: Potion;
  form: PotionForm;
}

const CATEGORY_TONES = {
  base: "neutral",
  positive: "teal",
  negative: "copper",
  mixed: "warning",
  utility: "neutral",
} as const;

export function PotionCard({ potion, form }: PotionCardProps) {
  const baseVariant = potion.variants[0];
  const durationLabel = baseVariant?.durationLabel[form] ?? "—";

  return (
    <Link
      to={`/potions/${potion.id}`}
      className="group flex flex-col justify-between gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-4 transition-colors duration-120 hover:border-accent-primary/70 hover:bg-surface-low"
    >
      <div className="flex items-start gap-3">
        <ItemIcon
          src={potion.iconPath}
          alt={potion.nameJa}
          kind="potion"
          color={potion.color}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-[16px] font-bold leading-[22px] text-text-primary group-hover:text-accent-primary">
              {potion.nameJa}
            </h2>
          </div>
          <p className="truncate font-mono-num text-[12px] text-text-secondary">{potion.nameEn}</p>
        </div>
      </div>

      <p className="text-[14px] leading-[20px] text-text-secondary">{potion.summary}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/60 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={CATEGORY_TONES[potion.category]}>{CATEGORY_LABELS[potion.category]}</Badge>
          {!potion.brewable && <Badge tone="error">醸造不可</Badge>}
          {potion.introducedIn && (
            <Badge tone="neutral" mono>
              {potion.introducedIn}
            </Badge>
          )}
          {potion.canExtend && <Badge tone="teal">延長可</Badge>}
          {potion.canEnhance && <Badge tone="copper">強化可</Badge>}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-[6px] border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold text-text-primary">
            {baseVariant?.levelLabel ?? "—"}
          </span>
          <span className="rounded-[6px] border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold text-accent-primary">
            {durationLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
