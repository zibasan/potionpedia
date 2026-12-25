import { ROMAN_NUMERAL, durationSec, formatDuration } from "../../types";
import type { Potion } from "../../types";

const EDITION = "java" as const;
const VERSION = "26.4";

export const potions: Potion[] = [
  // ===== 基本ポーション =====
  {
    id: "water",
    effectId: [],
    edition: EDITION,
    version: VERSION,
    nameJa: "水入り瓶",
    nameEn: "Water Bottle",
    reading: "みずいりびん",
    category: "base",
    color: "#385DC6",
    iconPath: "/images/potions/water.png",
    summary: "ガラス瓶に水を汲んだ、すべてのポーションのベース。",
    description:
      "ガラス瓶に水を汲んだもの。ここに素材を加えることで各種ポーションを醸造できる。効果はないが、スプラッシュ状態や残留状態で火に投げると消火できる。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 0,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(null),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "awkward",
    effectId: [],
    edition: EDITION,
    version: VERSION,
    nameJa: "奇妙なポーション",
    nameEn: "Awkward Potion",
    reading: "きみょうなぽーしょん",
    category: "base",
    color: "#385DC6",
    iconPath: "/images/potions/awkward.png",
    summary: "ほとんどの効果付きポーションのベース。",
    description:
      "水入り瓶にネザーウォートを投入すると醸造できる。飲んでも効果はない。ほぼすべての効果付きポーションのベースとなる。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 0,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(null),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "mundane",
    effectId: [],
    edition: EDITION,
    version: VERSION,
    nameJa: "ありふれたポーション",
    nameEn: "Mundane Potion",
    reading: "ありふれたぽーしょん",
    category: "base",
    color: "#385DC6",
    iconPath: "/images/potions/mundane.png",
    summary: "効果なし。他ポーションの醸造にも使用できない。",
    description:
      "水入り瓶にレッドストーンダストや砂糖などを直接投入すると醸造できる。効果はなく、他ポーションの醸造にも使用できない（スプラッシュ・残留化は可能）。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 0,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(null),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "thick",
    effectId: [],
    edition: EDITION,
    version: VERSION,
    nameJa: "濃厚なポーション",
    nameEn: "Thick Potion",
    reading: "のうこうなぽーしょん",
    category: "base",
    color: "#385DC6",
    iconPath: "/images/potions/thick.png",
    summary: "効果なし。他ポーションの醸造にも使用できない。",
    description:
      "水入り瓶にグロウストーンダストを直接投入すると作成される。効果はなく、他ポーションの醸造にも使用できない（スプラッシュ・残留化は可能）。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 0,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(null),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },

  // ===== 強化・補助ポーション =====
  {
    id: "swiftness",
    effectId: ["minecraft:speed"],
    edition: EDITION,
    version: VERSION,
    nameJa: "俊敏のポーション",
    nameEn: "Potion of Swiftness",
    reading: "しゅんびんのぽーしょん",
    category: "buff",
    color: "#33EBFF",
    iconPath: "/images/potions/swiftness.png",
    summary: "移動速度を 20% ～ 40% 上昇させる。",
    description:
      "移動速度、ダッシュ速度、ジャンプ距離を +20% ～ +40% 上昇させる。探索や戦闘の機動力を高めたいときに有効。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 +20%",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 +20%",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 +40%",
      },
    ],
  },
  {
    id: "leaping",
    effectId: ["minecraft:jump_boost"],
    edition: EDITION,
    version: VERSION,
    nameJa: "跳躍のポーション",
    nameEn: "Potion of Leaping",
    reading: "ちょうやくのぽーしょん",
    category: "buff",
    color: "#FDFF84",
    iconPath: "/images/potions/leaping.png",
    summary: "ジャンプ力を高くする。",
    description:
      "ジャンプ力を高め、ノーダメージで飛び降りられる高度上限が高くなる。最大+1.25ブロックの高さまで跳べる。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "+0.5ブロック分, 安全落下高度 +1",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "+0.5ブロック分, 安全落下高度 +1",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "+1.25ブロック分, 安全落下高度 +2",
      },
    ],
  },
  {
    id: "strength",
    effectId: ["minecraft:strength"],
    edition: EDITION,
    version: VERSION,
    nameJa: "力のポーション",
    nameEn: "Potion of Strength",
    reading: "ちからのぽーしょん",
    category: "buff",
    color: "#FFC700",
    iconPath: "/images/potions/strength.png",
    summary: "近接攻撃のダメージを 3～6 上昇させる。",
    description:
      "近接攻撃力を +3(♥×1.5) ～ +6(♥×3) 上昇させる。ボス戦やトライアルチャンバーでの戦闘に強力。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "攻撃力 +3(♥×1.5)",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "攻撃力 +3(♥×1.5)",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "攻撃力 +6(♥×3)",
      },
    ],
  },
  {
    id: "healing",
    effectId: ["minecraft:instant_health"],
    edition: EDITION,
    version: VERSION,
    nameJa: "治癒のポーション",
    nameEn: "Potion of Healing",
    reading: "ちゆのぽーしょん",
    category: "buff",
    color: "#F82423",
    iconPath: "/images/potions/healing.png",
    summary: "体力を即座に回復する。アンデッドモブにはダメージを与える。",
    description:
      "体力を即時に 4 (♥×2) ～ 8 (♥×4) 回復する。ゾンビやスケルトンなどアンデッドモブにはダメージを与える。",
    brewable: true,
    canExtend: false,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: {
          normal: 0,
          splash: 0,
          lingering: 5,
        },
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "体力 +4 (♥×2)",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: {
          normal: 0,
          splash: 0,
          lingering: 5,
        },
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "体力 +8 (♥×4)",
      },
    ],
  },
  {
    id: "regeneration",
    effectId: ["minecraft:regeneration"],
    edition: EDITION,
    version: VERSION,
    nameJa: "再生のポーション",
    nameEn: "Potion of Regeneration",
    reading: "さいせいのぽーしょん",
    category: "buff",
    color: "#CD5CAB",
    iconPath: "/images/potions/regeneration.png",
    summary: "体力を継続的に回復する。",
    description:
      '一定間隔で体力を回復する。Lv.I は "2.5秒"ごとに 1(♥×0.5) 回復、Lv.II は "1.25秒"ごとに 1 回復する。',
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(45),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "体力 +1 / 2.5秒",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "体力 +1 / 2.5秒",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(22),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "体力 +1 / 1.25秒",
      },
    ],
  },
  {
    id: "fire_resistance",
    effectId: ["minecraft:fire_resistance"],
    edition: EDITION,
    version: VERSION,
    nameJa: "耐火のポーション",
    nameEn: "Potion of Fire Resistance",
    reading: "たいかのぽーしょん",
    category: "buff",
    color: "#FF9900",
    iconPath: "/images/potions/fire_resistance.png",
    summary: "炎、マグマ(ブロック)などのダメージを無効化する。",
    description:
      "炎、マグマ(ブロック)、ブレイズの間接攻撃などによる火炎ダメージを完全に防ぐ。ネザー探索の必須アイテム。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "water_breathing",
    effectId: ["minecraft:water_breathing"],
    edition: EDITION,
    version: VERSION,
    nameJa: "水中呼吸のポーション",
    nameEn: "Potion of Water Breathing",
    reading: "すいちゅうこきゅうのぽーしょん",
    category: "buff",
    color: "#98DAC0",
    iconPath: "/images/potions/water_breathing.png",
    summary: "水中で溺れることを防ぐ。",
    description: "水中で酸素ゲージが減らなくなる。海底神殿の攻略や水中建築に便利。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "night_vision",
    effectId: ["minecraft:night_vision"],
    edition: EDITION,
    version: VERSION,
    nameJa: "暗視のポーション",
    nameEn: "Potion of Night Vision",
    reading: "あんしのぽーしょん",
    category: "buff",
    color: "#C2FF66",
    iconPath: "/images/potions/night_vision.png",
    summary: "暗闇や水中でも明るく見えるようになる。",
    description: "水中を含むすべての場所で視界を最大まで明るくする。洞窟や夜の探索に便利。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "invisibility",
    effectId: ["minecraft:invisibility"],
    edition: EDITION,
    version: VERSION,
    nameJa: "透明化のポーション",
    nameEn: "Potion of Invisibility",
    reading: "とうめいかのぽーしょん",
    category: "buff",
    color: "#F6F6F6",
    iconPath: "/images/potions/invisibility.png",
    summary: "エンティティの本体のみを透明にする。",
    description: "エンティティの本体を透明化する。装備やアイテムは透明にならない。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(480),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "slow_falling",
    effectId: ["minecraft:slow_falling"],
    edition: EDITION,
    version: VERSION,
    nameJa: "低速落下のポーション",
    nameEn: "Potion of Slow Falling",
    reading: "ていそくらっかのぽーしょん",
    category: "buff",
    color: "#F3CFB9",
    iconPath: "/images/potions/slow_falling.png",
    summary: "落下速度を低下させ、落下ダメージを無効化する。",
    description:
      "落下速度を大幅に抑え、落下ダメージを無効にする。エンドシティ探索や高所作業で非常に有効。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(240),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },

  // ===== 複合ポーション =====
  {
    id: "turtle_master",
    effectId: ["minecraft:resistance", "minecraft:slowness"],
    edition: EDITION,
    version: VERSION,
    nameJa: "タートルマスターのポーション",
    nameEn: "Potion of the Turtle Master",
    reading: "たーとるますたーのぽーしょん",
    category: "other",
    color: "#8D82E6",
    iconPath: "/images/potions/turtle_master.png",
    summary: "非常に高い耐性と強い移動速度低下を同時に得る。",
    description:
      "耐性 III（ダメージ -60%）と移動速度低下 IV（-60%）を同時に得る。強化版は耐性 IV（-80%）と速度低下 VI（-90%）になる。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        effectLevels: {
          "minecraft:resistance": 3,
          "minecraft:slowness": 4,
        },
        get levelLabel() {
          return `耐性 Lv.III / 移動速度低下 Lv.IV`;
        },
        durationSec: durationSec(20),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "被ダメージ -60% / 移動 -60%",
      },
      {
        tier: "extended",
        level: 1,
        effectLevels: {
          "minecraft:resistance": 3,
          "minecraft:slowness": 4,
        },
        get levelLabel() {
          return `耐性 Lv.III / 移動速度低下 Lv.IV`;
        },
        durationSec: durationSec(40),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "被ダメージ -60% / 移動 -60%",
      },
      {
        tier: "enhanced",
        level: 2,
        effectLevels: {
          "minecraft:resistance": 4,
          "minecraft:slowness": 6,
        },
        get levelLabel() {
          return `耐性 Lv.IV / 移動速度低下 Lv.VI`;
        },
        durationSec: durationSec(20),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "被ダメージ -80% / 移動 -90%",
      },
    ],
  },

  // ===== 弱体・妨害ポーション =====
  {
    id: "poison",
    effectId: ["minecraft:poison"],
    edition: EDITION,
    version: VERSION,
    nameJa: "毒のポーション",
    nameEn: "Potion of Poison",
    reading: "どくのぽーしょん",
    category: "debuff",
    color: "#87A363",
    iconPath: "/images/potions/poison.png",
    summary: "体力が残り 1 になるまで、体力を継続的に削る。",
    description:
      "体力が残り 1(♥×0.5) になるまで、1.25 秒ごとに 1 ダメージを与える。Lv.II では 0.4 秒ごとに 1 ダメージを与える。アンデッドモブ、クモ、洞窟グモ、オウムガイ、ボスモブには無効。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(45),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(21),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "harming",
    effectId: ["minecraft:instant_damage"],
    edition: EDITION,
    version: VERSION,
    nameJa: "負傷のポーション",
    nameEn: "Potion of Harming",
    reading: "ふしょうのぽーしょん",
    category: "debuff",
    color: "#A9656A",
    iconPath: "/images/potions/harming.png",
    summary: "即座にダメージを与える。アンデッドモブは回復する。",
    description: "6 (♥×3) ～ 12 (♥×6) のダメージを即時に与える。アンデッドモブは逆に回復する。",
    brewable: true,
    canExtend: false,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: {
          normal: 0,
          splash: 0,
          lingering: 5,
        },
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "ダメージ 6 (♥×3)",
      },
      {
        tier: "enhanced",
        level: 2,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: {
          normal: 0,
          splash: 0,
          lingering: 5,
        },
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "ダメージ 12 (♥×6)",
      },
    ],
  },
  {
    id: "slowness",
    effectId: ["minecraft:slowness"],
    edition: EDITION,
    version: VERSION,
    nameJa: "鈍化のポーション",
    nameEn: "Potion of Slowness",
    reading: "どんかのぽーしょん",
    category: "debuff",
    color: "#8BAFE0",
    iconPath: "/images/potions/slowness.png",
    summary: "移動速度を低下させる。",
    description: "移動速度を Lv.I で 15%、強化版（Lv.IV）で 60% 低下させる。",
    brewable: true,
    canExtend: true,
    canEnhance: true,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 -15%",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(240),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 -15%",
      },
      {
        tier: "enhanced",
        level: 4,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(20),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "移動速度 -60%",
      },
    ],
  },
  {
    id: "weakness",
    effectId: ["minecraft:weakness"],
    edition: EDITION,
    version: VERSION,
    nameJa: "弱化のポーション",
    nameEn: "Potion of Weakness",
    reading: "じゃっかのぽーしょん",
    category: "debuff",
    color: "#484D48",
    iconPath: "/images/potions/weakness.png",
    summary: "近接攻撃力を低下させる。村人ゾンビの治療に必須。",
    description:
      "近接攻撃力を 4(♥×2) 低下させる。水入り瓶から発酵したクモの目で直接醸造できる。村人ゾンビの治療時はスプラッシュポーションを使う。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "攻撃力 -4",
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(240),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "攻撃力 -4",
      },
    ],
  },

  // ===== 1.21 トライアルチャンバー系 =====
  {
    id: "wind_charged",
    effectId: ["minecraft:wind_charged"],
    edition: EDITION,
    version: VERSION,
    nameJa: "蓄風のポーション",
    nameEn: "Potion of Wind Charging",
    reading: "ちくふうのぽーしょん",
    category: "debuff",
    color: "#BDC9FF",
    iconPath: "/images/potions/wind_charged.png",
    summary: "死亡時にウィンドチャージの爆発を発生させる。",
    description:
      "1.21 で追加。この効果を持つエンティティが死亡すると、ウィンドチャージと同じ突風の爆発が発生し、周囲を吹き飛ばす。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    introducedIn: "1.21",
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "oozing",
    effectId: ["minecraft:oozing"],
    edition: EDITION,
    version: VERSION,
    nameJa: "滲出のポーション",
    nameEn: "Potion of Oozing",
    reading: "しんしゅつのぽーしょん",
    category: "debuff",
    color: "#99FFA3",
    iconPath: "/images/potions/oozing.png",
    summary: "死亡すると、中サイズのスライムを2体召喚する。",
    description:
      "1.21 で追加。スライム以外のエンティティがこの効果中に死亡すると、その場に中サイズのスライムが2体出現する。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    introducedIn: "1.21",
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "infested",
    effectId: ["minecraft:infested"],
    edition: EDITION,
    version: VERSION,
    nameJa: "虫食いのポーション",
    nameEn: "Potion of Infestation",
    reading: "むしくいのぽーしょん",
    category: "debuff",
    color: "#8C9B8C",
    iconPath: "/images/potions/infested.png",
    summary: "ダメージを受けると確率でシルバーフィッシュが出現する。",
    description:
      "1.21 で追加。この効果を持つエンティティがダメージを受けると、10%の確率でシルバーフィッシュが1〜2体出現する。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    introducedIn: "1.21",
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "weaving",
    effectId: ["minecraft:weaving"],
    edition: EDITION,
    version: VERSION,
    nameJa: "巣張りのポーション",
    nameEn: "Potion of Weaving",
    reading: "すばりのぽーしょん",
    category: "debuff",
    color: "#78695A",
    iconPath: "/images/potions/weaving.png",
    summary: "死亡するとその場にクモの巣が設置される。",
    description:
      "1.21 で追加。この効果を持つエンティティが死亡すると、その場にクモの巣が設置される。",
    brewable: true,
    canExtend: false,
    canEnhance: false,
    introducedIn: "1.21",
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(180),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },
  {
    id: "freezing",
    effectId: ["minecraft:freezing"],
    edition: EDITION,
    version: VERSION,
    nameJa: "凍結のポーション",
    nameEn: "Potion of Freezing",
    reading: "とうけつのぽーしょん",
    category: "debuff",
    color: "#9EEEEE",
    iconPath: "/images/potions/infested.png",
    summary: "移動速度が低下し、徐々に凍結ダメージを受ける。",
    description:
      "26.4 で追加。この効果を受けると、移動速度が低下し徐々に凍結ダメージを受ける。革の防具を装備している場合には効果を受けない。",
    brewable: true,
    canExtend: true,
    canEnhance: false,
    introducedIn: "26.4",
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(45),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
      {
        tier: "extended",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(90),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
      },
    ],
  },

  // ===== 醸造不可（参考データ） =====
  {
    id: "luck",
    effectId: ["minecraft:luck"],
    edition: EDITION,
    version: VERSION,
    nameJa: "幸運のポーション",
    nameEn: "Potion of Luck",
    reading: "こううんのぽーしょん",
    category: "other",
    color: "#59C106",
    iconPath: "/images/potions/luck.png",
    summary: "ルートテーブルの幸運値を上昇させる（醸造不可）。",
    description:
      "Java Edition に存在するが、サバイバルモードでは醸造できない。クリエイティブインベントリやコマンドでのみ入手可能。",
    brewable: false,
    unbrewableReason: "サバイバルでは醸造不可（コマンド・クリエイティブ限定）",
    canExtend: false,
    canEnhance: false,
    variants: [
      {
        tier: "base",
        level: 1,
        get levelLabel() {
          if (this.level === 0) {
            return "効果なし";
          }
          return `Lv.${ROMAN_NUMERAL[this.level] ?? this.level}`;
        },
        durationSec: durationSec(300),
        get durationLabel() {
          return {
            normal: formatDuration(this.durationSec.normal),
            splash: formatDuration(this.durationSec.splash),
            lingering: formatDuration(this.durationSec.lingering),
          };
        },
        note: "幸運 +1",
      },
    ],
  },
  {
    id: "uncraftable",
    effectId: [],
    edition: EDITION,
    version: VERSION,
    nameJa: "クラフト不可能なポーション",
    nameEn: "Uncraftable Potion",
    reading: "くらふとふかのうなぽーしょん",
    category: "other",
    color: "#385DC6",
    iconPath: "/images/potions/water.png",
    summary: "ルートテーブルの幸運値を上昇させる（醸造不可）。",
    description:
      "Java Edition に存在するが、コマンドで有効なエフェクトのIDが指定されていない場合にのみ入手できる。サバイバルでは醸造できない。",
    brewable: false,
    unbrewableReason: "サバイバルでは醸造不可（コマンド限定）",
    canExtend: false,
    canEnhance: false,
    variants: [],
    command: "{}",
  },
];
