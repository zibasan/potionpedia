import { Link } from "react-router-dom";
import { getPotionDisplayNames } from "../data/format";
import { CATEGORY_LABELS, type Potion, type PotionForm, type PotionTier } from "../data/types";
import { Badge } from "./Badge";
import { ItemIcon } from "./ItemIcon";

interface PotionCardProps {
  potion: Potion;
  form: PotionForm;
  tier?: PotionTier;
  layout?: "grid" | "list";
}

const CATEGORY_TONES = {
  base: "neutral",
  buff: "teal",
  debuff: "copper",
  other: "warning",
} as const;

export function PotionCard({ potion, form, tier = "base", layout = "grid" }: PotionCardProps) {
  const matchedVariant = potion.variants.find((v) => v.tier === tier);
  const levelLabel = matchedVariant?.levelLabel ?? "—";
  const durationLabel = matchedVariant?.durationLabel[form] ?? "—";
  const hasTier = Boolean(matchedVariant);
  const { nameJa, nameEn } = getPotionDisplayNames(potion, form);

  if (layout === "list") {
    return (
      <Link
        to={`/potions/${potion.id}`}
        className="group flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-3 transition-colors duration-120 hover:border-accent-primary/70 hover:bg-surface-low sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <ItemIcon
            src={potion.iconPath}
            alt={nameJa}
            kind="potion"
            color={potion.color}
            form={form}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-[15px] font-bold leading-5 text-text-primary group-hover:text-accent-primary">
                {nameJa}
              </h2>
              <span className="truncate font-mono-num text-[12px] text-text-secondary">
                {nameEn}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[13px] text-text-secondary">{potion.summary}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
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

          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className={`rounded-md border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold ${
                hasTier ? "text-text-primary" : "text-outline"
              }`}
            >
              {levelLabel}
            </span>
            <span
              className={`min-w-13.5 rounded-md border border-outline-variant bg-surface-mid px-2 py-0.5 text-center font-mono-num text-[12px] font-semibold ${
                hasTier ? "text-accent-primary" : "text-outline"
              }`}
            >
              {durationLabel}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/potions/${potion.id}`}
      className="group flex flex-col justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4 transition-colors duration-120 hover:border-accent-primary/70 hover:bg-surface-low"
    >
      <div className="flex items-start gap-3">
        <ItemIcon
          src={potion.iconPath}
          alt={nameJa}
          kind="potion"
          color={potion.color}
          form={form}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-[16px] font-bold leading-5.5 text-text-primary group-hover:text-accent-primary">
              {nameJa}
            </h2>
          </div>
          <p className="truncate font-mono-num text-[12px] text-text-secondary">{nameEn}</p>
        </div>
      </div>

      <p className="text-[14px] leading-5 text-text-secondary">{potion.summary}</p>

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
          <span
            className={`rounded-md border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold ${
              hasTier ? "text-text-primary" : "text-outline"
            }`}
          >
            {levelLabel}
          </span>
          <span
            className={`rounded-md border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold ${
              hasTier ? "text-accent-primary" : "text-outline"
            }`}
          >
            {durationLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
