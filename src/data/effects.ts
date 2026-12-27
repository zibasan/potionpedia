export interface StatusEffectMeta {
  id: string;
  key: string;
  nameJa: string;
  type: "buff" | "debuff" | "neutral";
  iconPath: string;
}

const RAW_EFFECTS: { id: string; nameJa: string; type: "buff" | "debuff" | "neutral" }[] = [
  { id: "minecraft:speed", nameJa: "移動速度上昇", type: "buff" },
  { id: "minecraft:slowness", nameJa: "移動速度低下", type: "debuff" },
  { id: "minecraft:haste", nameJa: "採掘速度上昇", type: "buff" },
  { id: "minecraft:mining_fatigue", nameJa: "採掘速度低下", type: "debuff" },
  { id: "minecraft:strength", nameJa: "攻撃力上昇", type: "buff" },
  { id: "minecraft:instant_health", nameJa: "即時回復", type: "buff" },
  { id: "minecraft:instant_damage", nameJa: "即時ダメージ", type: "debuff" },
  { id: "minecraft:jump_boost", nameJa: "跳躍力上昇", type: "buff" },
  { id: "minecraft:nausea", nameJa: "吐き気", type: "debuff" },
  { id: "minecraft:regeneration", nameJa: "再生能力", type: "buff" },
  { id: "minecraft:resistance", nameJa: "耐性", type: "buff" },
  { id: "minecraft:fire_resistance", nameJa: "火炎耐性", type: "buff" },
  { id: "minecraft:water_breathing", nameJa: "水中呼吸", type: "buff" },
  { id: "minecraft:invisibility", nameJa: "透明化", type: "buff" },
  { id: "minecraft:blindness", nameJa: "盲目", type: "debuff" },
  { id: "minecraft:night_vision", nameJa: "暗視", type: "buff" },
  { id: "minecraft:hunger", nameJa: "空腹", type: "debuff" },
  { id: "minecraft:weakness", nameJa: "弱体化", type: "debuff" },
  { id: "minecraft:poison", nameJa: "毒", type: "debuff" },
  { id: "minecraft:wither", nameJa: "衰弱", type: "debuff" },
  { id: "minecraft:health_boost", nameJa: "体力増強", type: "buff" },
  { id: "minecraft:absorption", nameJa: "衝撃吸収", type: "buff" },
  { id: "minecraft:saturation", nameJa: "満腹度回復", type: "buff" },
  { id: "minecraft:glowing", nameJa: "発光", type: "neutral" },
  { id: "minecraft:levitation", nameJa: "浮遊", type: "debuff" },
  { id: "minecraft:luck", nameJa: "幸運", type: "buff" },
  { id: "minecraft:unluck", nameJa: "不運", type: "debuff" },
  { id: "minecraft:slow_falling", nameJa: "落下速度低下", type: "buff" },
  { id: "minecraft:conduit_power", nameJa: "コンジットパワー", type: "buff" },
  { id: "minecraft:dolphins_grace", nameJa: "イルカの好意", type: "buff" },
  { id: "minecraft:bad_omen", nameJa: "不吉な予感", type: "neutral" },
  { id: "minecraft:hero_of_the_village", nameJa: "村の英雄", type: "buff" },
  { id: "minecraft:darkness", nameJa: "暗闇", type: "debuff" },
  { id: "minecraft:trial_omen", nameJa: "試練の予感", type: "neutral" },
  { id: "minecraft:raid_omen", nameJa: "襲撃の予感", type: "neutral" },
  { id: "minecraft:wind_charged", nameJa: "蓄風", type: "debuff" },
  { id: "minecraft:weaving", nameJa: "巣張り", type: "debuff" },
  { id: "minecraft:oozing", nameJa: "滲出", type: "debuff" },
  { id: "minecraft:infested", nameJa: "虫食い", type: "debuff" },
  { id: "minecraft:freezing", nameJa: "凍結", type: "debuff" },
  { id: "minecraft:breath_of_the_nautilus", nameJa: "オウムガイの息吹", type: "buff" },
];

export const ALL_EFFECTS: StatusEffectMeta[] = RAW_EFFECTS.map((effect) => {
  const key = effect.id.replace(/^minecraft:/, "");
  return {
    ...effect,
    key,
    iconPath: `/images/effects/${key}.png`,
  };
});
