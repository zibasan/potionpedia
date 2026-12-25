export type Edition = "java" | "bedrock";

export type PotionCategory = "base" | "buff" | "debuff" | "other";

export type PotionForm = "normal" | "splash" | "lingering";

export type PotionTier = "base" | "extended" | "enhanced";

export const ROMAN_NUMERAL = ["", "I", "II", "III", "IV", "V"];

export const durationSec = (normal: number | null) => ({
  normal,
  splash: normal,
  lingering: normal === null ? null : Math.floor(normal / 4),
});

export const formatDuration = (seconds: number | null): string => {
  if (seconds === null) {
    return "—";
  }
  if (seconds === 0) {
    return "即時";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes.toString()}:${remainingSeconds.toString().padStart(2, "0")}`;
};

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
  effectLevels?: Record<string, number>;
  durationSec: Record<PotionForm, number | null>;
  durationLabel: Record<PotionForm, string>;
  note?: string;
}

export interface Potion {
  id: string;
  effectId: string[];
  edition: Edition;
  version: string;
  nameJa: string;
  nameEn: string;
  reading: string;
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
  command?: string;
}

export interface Ingredient {
  id: string;
  minecraftId: string;
  edition: Edition;
  version: string;
  nameJa: string;
  nameEn: string;
  reading: string;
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
  version: "26.4",
  label: "Java Edition 26.4",
};

export const CATEGORY_LABELS: Record<PotionCategory, string> = {
  base: "基本",
  buff: "バフ",
  debuff: "デバフ",
  other: "その他",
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
