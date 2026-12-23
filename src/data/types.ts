export type Edition = "java" | "bedrock";

export type PotionCategory = "base" | "positive" | "negative" | "mixed" | "utility";

export type PotionForm = "normal" | "splash" | "lingering";

export type PotionTier = "base" | "extended" | "enhanced";

export type BrewingKind =
  | "base"
  | "effect"
  | "extend"
  | "enhance"
  | "corrupt"
  | "splash"
  | "lingering";

export interface EditionMeta {
  edition: Edition;
  version: string;
  label: string;
}

export interface PotionVariantSpec {
  tier: PotionTier;
  level: number;
  levelLabel: string;
  durationSec: Record<PotionForm, number | null>;
  durationLabel: Record<PotionForm, string>;
  note?: string;
}

export interface Potion {
  id: string;
  minecraftId: string;
  edition: Edition;
  version: string;
  nameJa: string;
  nameEn: string;
  category: PotionCategory;
  color: string;
  iconPath: string;
  summary: string;
  description: string;
  brewable: boolean;
  unbrewableReason?: string;
  canExtend: boolean;
  canEnhance: boolean;
  variants: PotionVariantSpec[];
  introducedIn?: string;
}

export interface Ingredient {
  id: string;
  minecraftId: string;
  edition: Edition;
  version: string;
  nameJa: string;
  nameEn: string;
  iconPath: string;
  role: "base" | "effect" | "modifier" | "container";
  roleLabel: string;
  description: string;
  effectSummary: string;
}

export interface BrewingRecipe {
  id: string;
  edition: Edition;
  version: string;
  inputPotionId: string;
  ingredientId: string;
  outputPotionId: string;
  kind: BrewingKind;
  note?: string;
}

export const EDITION_META: EditionMeta = {
  edition: "java",
  version: "1.21",
  label: "Java Edition 1.21",
};

export const CATEGORY_LABELS: Record<PotionCategory, string> = {
  base: "基本",
  positive: "強化・補助",
  negative: "弱体・妨害",
  mixed: "複合",
  utility: "特殊・実用",
};

export const BREWING_KIND_LABELS: Record<BrewingKind, string> = {
  base: "ベース作成",
  effect: "効果付与",
  extend: "時間延長",
  enhance: "効果強化",
  corrupt: "効果変化（反転）",
  splash: "スプラッシュ化",
  lingering: "残留化",
};
