import type { Potion, PotionForm } from "./types";

/**
 * ポーションの種類（通常 / スプラッシュ / 残留）に応じた日本語・英語名を返す。
 */
export function getPotionDisplayNames(
  potion: Pick<Potion, "id" | "nameJa" | "nameEn" | "category">,
  form: PotionForm,
): { nameJa: string; nameEn: string } {
  if (form === "normal") {
    return { nameJa: potion.nameJa, nameEn: potion.nameEn };
  }

  const prefixJa = form === "splash" ? "スプラッシュ" : "残留";
  const prefixEn = form === "splash" ? "Splash" : "Lingering";

  if (potion.id === "water") {
    return {
      nameJa: potion.nameJa.replace(/瓶$/, `${prefixJa}瓶`),
      nameEn: `${prefixEn} ${potion.nameEn}`,
    };
  }

  const nameJa = potion.nameJa.replace(/ポーション$/, `${prefixJa}ポーション`);

  // 基本ポーション（Awkward / Mundane / Thick など）は英語のみ「~ Splash/Lingering Potion」
  const nameEn =
    potion.category === "base"
      ? potion.nameEn.replace(/Potion$/, `${prefixEn} Potion`)
      : `${prefixEn} ${potion.nameEn}`;

  return { nameJa, nameEn };
}
