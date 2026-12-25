import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Terminal, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/Badge";
import { BrewingFlow } from "../components/BrewingFlow";
import { BrewingTree } from "../components/BrewingTree";
import { ItemIcon } from "../components/ItemIcon";
import { PotionCommandModal } from "../components/PotionCommandModal";
import { getPotionDisplayNames } from "../data/format";
import {
  getDerivedRecipes,
  getIngredientById,
  getModifierSummary,
  getPotionById,
  getPrimaryBrewingPath,
  getRecipesForOutput,
} from "../data/queries";
import {
  BREWING_KIND_LABELS,
  CATEGORY_LABELS,
  type PotionForm,
  type PotionTier,
  type PotionVariantSpec,
} from "../data/types";

const FORM_OPTIONS: { value: PotionForm; label: string }[] = [
  { value: "normal", label: "通常" },
  { value: "splash", label: "スプラッシュ" },
  { value: "lingering", label: "残留" },
];

const TIER_LABELS: Record<PotionTier, string> = {
  base: "基本",
  extended: "延長（レッドストーン）",
  enhanced: "強化（グロウストーン）",
};

const EFFECT_META: Record<string, { name: string; type: "buff" | "debuff" }> = {
  "minecraft:speed": { name: "移動速度上昇", type: "buff" },
  "minecraft:jump_boost": { name: "跳躍力上昇", type: "buff" },
  "minecraft:strength": { name: "攻撃力上昇", type: "buff" },
  "minecraft:instant_health": { name: "即時回復", type: "buff" },
  "minecraft:regeneration": { name: "再生能力", type: "buff" },
  "minecraft:fire_resistance": { name: "火炎耐性", type: "buff" },
  "minecraft:water_breathing": { name: "水中呼吸", type: "buff" },
  "minecraft:night_vision": { name: "暗視", type: "buff" },
  "minecraft:invisibility": { name: "透明化", type: "buff" },
  "minecraft:slow_falling": { name: "落下速度低下", type: "buff" },
  "minecraft:resistance": { name: "耐性", type: "buff" },
  "minecraft:poison": { name: "毒", type: "debuff" },
  "minecraft:instant_damage": { name: "即時ダメージ", type: "debuff" },
  "minecraft:slowness": { name: "移動速度低下", type: "debuff" },
  "minecraft:weakness": { name: "弱体化", type: "debuff" },
  "minecraft:wind_charged": { name: "蓄風", type: "debuff" },
  "minecraft:oozing": { name: "滲出", type: "debuff" },
  "minecraft:infested": { name: "虫食い", type: "debuff" },
  "minecraft:weaving": { name: "巣張り", type: "debuff" },
  "minecraft:freezing": { name: "凍結", type: "debuff" },
  "minecraft:luck": { name: "幸運", type: "buff" },
};

function toRoman(num: number): string {
  const map: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = num;
  let result = "";
  for (const [value, symbol] of map) {
    while (n >= value) {
      result += symbol;
      n -= value;
    }
  }
  return result || String(num);
}

function formatSecShort(sec: number): string {
  if (sec === 0) return "即時";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getEffectLevelSummaries(variants: PotionVariantSpec[], effectId: string) {
  const byLevel = new Map<number, { normal: number[]; lingering: number[] }>();
  for (const v of variants) {
    const level = v.effectLevels?.[effectId] ?? v.level;
    if (level <= 0) continue;
    const sec = v.durationSec.normal;
    if (sec === null) continue;
    const durations = byLevel.get(level) ?? { normal: [], lingering: [] };
    if (!durations.normal.includes(sec)) durations.normal.push(sec);
    if (
      v.durationSec.lingering !== null &&
      !durations.lingering.includes(v.durationSec.lingering)
    ) {
      durations.lingering.push(v.durationSec.lingering);
    }
    byLevel.set(level, durations);
  }
  return [...byLevel.entries()]
    .sort(([a], [b]) => a - b)
    .map(([level, durations]) => {
      const formatRange = (secs: number[]) => {
        const sorted = [...secs].sort((a, b) => a - b);
        return sorted.length === 1
          ? formatSecShort(sorted[0])
          : `${formatSecShort(sorted[0])} ~ ${formatSecShort(sorted[sorted.length - 1])}`;
      };
      const normalText = formatRange(durations.normal);
      const lingeringText =
        durations.lingering.length > 0 ? formatRange(durations.lingering) : null;
      const timeText =
        lingeringText && lingeringText !== normalText
          ? `${normalText} / 残留 ${lingeringText}`
          : normalText;
      return { level, roman: toRoman(level), timeText };
    });
}

export function PotionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const potion = id ? getPotionById(id) : undefined;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isCommandModalOpen, setIsCommandModalOpen] = useState(false);
  const [form, setForm] = useState<PotionForm>("normal");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!potion) {
    return (
      <div className="rounded-lg border border-outline-variant bg-surface-lowest p-8 text-center">
        <p className="text-[16px] font-bold text-text-primary">ポーションが見つかりません</p>
        <Link
          to="/potions"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 text-[14px] font-bold text-accent-primary hover:border-accent-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const brewingPath = getPrimaryBrewingPath(potion.id);
  const incomingRecipes = getRecipesForOutput(potion.id);
  const derivedRecipes = getDerivedRecipes(potion.id);
  const modifiers = getModifierSummary(potion);
  const { nameJa, nameEn } = getPotionDisplayNames(potion, form);

  const handleCopyEffectId = async (effectId: string) => {
    try {
      await navigator.clipboard.writeText(effectId);
      setCopiedId(effectId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === effectId ? null : prev));
      }, 1500);
    } catch {
      // クリップボードAPIが使えない環境は無視
    }
  };

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div>
        <Link
          to="/potions"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-text-secondary transition-colors duration-120 hover:text-accent-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          ポーション一覧へ戻る
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        {/* 左ペイン：粘着スクロールする概要カード */}
        <aside className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6 lg:sticky lg:top-19">
          <div className="flex items-start gap-4">
            <ItemIcon
              src={potion.iconPath}
              alt={nameJa}
              kind="potion"
              color={potion.color}
              form={form}
              size="lg"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-[24px] font-bold leading-7.5 text-text-primary">
                  {nameJa}
                </h1>
              </div>
              <p className="font-mono-num text-[13px] text-text-secondary">{nameEn}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="teal">{CATEGORY_LABELS[potion.category]}</Badge>
            {!potion.brewable && <Badge tone="error">醸造不可</Badge>}
            {potion.introducedIn && (
              <Badge tone="neutral" mono>
                追加: {potion.introducedIn}
              </Badge>
            )}
            <Badge tone={potion.canExtend ? "teal" : "neutral"}>
              {potion.canExtend ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              延長{potion.canExtend ? "可" : "不可"}
            </Badge>
            <Badge tone={potion.canEnhance ? "copper" : "neutral"}>
              {potion.canEnhance ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              強化{potion.canEnhance ? "可" : "不可"}
            </Badge>
          </div>

          {/* 種類切替（通常 / スプラッシュ / 残留） */}
          <div
            className="inline-flex w-full rounded-md border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="ポーションの種類"
          >
            {FORM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(opt.value)}
                className={`flex-1 rounded-sm px-2.5 py-1.5 text-[12px] font-bold transition-colors duration-120 ${
                  form === opt.value
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <p className="text-[14px] leading-5.5 text-text-primary">{potion.description}</p>

          {potion.unbrewableReason && (
            <div className="rounded-md border border-status-error/40 bg-status-error/10 px-3 py-2 text-[13px] text-status-error">
              {potion.unbrewableReason}
            </div>
          )}

          {/* 付与されるエフェクトの概要 */}
          {potion.effectId.length > 0 &&
            (() => {
              return (
                <div className="flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
                  <span className="text-[12px] font-bold text-text-secondary">
                    付与されるエフェクト
                  </span>
                  <div className="flex flex-col gap-2">
                    {potion.effectId.map((effectId) => {
                      const effectKey = effectId.replace(/^minecraft:/, "");
                      const meta = EFFECT_META[effectId] ?? {
                        name: effectKey,
                        type: potion.category === "debuff" ? "debuff" : "buff",
                      };
                      const nameColor = meta.type === "buff" ? "text-sky-400" : "text-red-400";
                      const fallbackColor = meta.type === "buff" ? "#38bdf8" : "#f87171";
                      const levelSummaries = getEffectLevelSummaries(potion.variants, effectId);
                      const minLv = levelSummaries[0]?.roman;
                      const maxLv = levelSummaries[levelSummaries.length - 1]?.roman;
                      const rangeLabel =
                        minLv && maxLv ? (minLv === maxLv ? minLv : `${minLv}, ${maxLv}`) : null;

                      return (
                        <div
                          key={effectId}
                          className="flex flex-col gap-1.5 rounded-md border border-outline-variant bg-surface-low px-3 py-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <ItemIcon
                                src={`/images/effects/${effectKey}.png`}
                                alt={meta.name}
                                kind="effect"
                                color={fallbackColor}
                                size="sm"
                              />
                              <span className={`text-[14px] font-bold ${nameColor}`}>
                                {meta.name}
                              </span>
                            </div>
                            {rangeLabel && (
                              <Badge tone={meta.type === "buff" ? "teal" : "error"} mono>
                                {rangeLabel}
                              </Badge>
                            )}
                          </div>
                          {levelSummaries.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-[12px] text-text-secondary">
                              {levelSummaries.map((item) => (
                                <span key={item.level}>
                                  {item.roman} {item.timeText}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {/* エフェクトID（コピー可） */}
          <div className="flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
            <span className="text-[12px] font-bold text-text-secondary">エフェクトID</span>
            {potion.effectId.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                {potion.effectId.map((effectId) => {
                  const isCopied = copiedId === effectId;
                  return (
                    <button
                      key={effectId}
                      type="button"
                      onClick={() => handleCopyEffectId(effectId)}
                      title="クリックしてIDをコピー"
                      className="group flex items-center justify-between gap-2 rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 text-left transition-colors duration-120 hover:border-accent-primary"
                    >
                      <code className="truncate font-mono-num text-[12px] text-text-primary group-hover:text-accent-primary">
                        {effectId}
                      </code>
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-accent-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0 text-outline group-hover:text-accent-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[13px] text-text-secondary">効果なし</p>
            )}
          </div>

          {/* コマンドモーダル起動ボタン */}
          <button
            type="button"
            onClick={() => setIsCommandModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-accent-primary/50 bg-accent-primary/10 px-4 py-2.5 text-[13px] font-bold text-accent-primary transition-colors duration-120 hover:bg-accent-primary hover:text-accent-primary-fg"
          >
            <Terminal className="h-4 w-4" />
            <span>取得・付与コマンドを見る</span>
          </button>
        </aside>

        {/* 右ペイン：詳細データ */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* バリエーション比較テーブル */}
          <section className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-6">
            <h2 className="font-heading text-[20px] font-bold text-text-primary">
              バリエーション比較
            </h2>
            {potion.variants.length === 0 ? (
              <p className="text-[14px] text-text-secondary">バリエーションはありません</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-135 border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-outline-variant text-[12px] font-bold text-text-secondary">
                      <th className="py-2 pr-4">種類</th>
                      <th className="py-2 px-4">効果レベル</th>
                      <th
                        className={`py-2 px-4 transition-colors duration-120 ${
                          form === "normal"
                            ? "rounded-t-sm bg-accent-primary/15 text-accent-primary"
                            : ""
                        }`}
                      >
                        通常
                      </th>
                      <th
                        className={`py-2 px-4 transition-colors duration-120 ${
                          form === "splash"
                            ? "rounded-t-sm bg-accent-primary/15 text-accent-primary"
                            : ""
                        }`}
                      >
                        スプラッシュ
                      </th>
                      <th
                        className={`py-2 px-4 transition-colors duration-120 ${
                          form === "lingering"
                            ? "rounded-t-sm bg-accent-primary/15 text-accent-primary"
                            : ""
                        }`}
                      >
                        残留
                      </th>
                      <th className="py-2 pl-4">備考</th>
                    </tr>
                  </thead>
                  <tbody>
                    {potion.variants.map((variant) => (
                      <tr
                        key={variant.tier}
                        className="border-b border-outline-variant/50 last:border-b-0"
                      >
                        <td className="py-3 pr-4 font-bold text-text-primary">
                          {TIER_LABELS[variant.tier]}
                        </td>
                        <td className="py-3 px-4 font-mono-num text-text-primary">
                          {variant.levelLabel}
                        </td>
                        <td
                          className={`py-3 px-4 font-mono-num transition-colors duration-120 ${
                            form === "normal"
                              ? "bg-accent-primary/10 font-bold text-accent-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {variant.durationLabel.normal}
                        </td>
                        <td
                          className={`py-3 px-4 font-mono-num transition-colors duration-120 ${
                            form === "splash"
                              ? "bg-accent-primary/10 font-bold text-accent-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {variant.durationLabel.splash}
                        </td>
                        <td
                          className={`py-3 px-4 font-mono-num transition-colors duration-120 ${
                            form === "lingering"
                              ? "bg-accent-primary/10 font-bold text-accent-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {variant.durationLabel.lingering}
                        </td>
                        <td className="py-3 pl-4 text-[13px] text-text-secondary">
                          {variant.note ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 醸造レシピ */}
          <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-[20px] font-bold text-text-primary">醸造レシピ</h2>
              <span className="font-mono-num text-[12px] text-text-secondary">
                工程時間: 20秒 / 工程
              </span>
            </div>

            <BrewingFlow steps={brewingPath} />

            {incomingRecipes.length > 1 && (
              <div className="mt-2 flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
                <h3 className="text-[13px] font-bold text-text-secondary">その他の直接レシピ</h3>
                <ul className="flex flex-col gap-2">
                  {incomingRecipes.map((recipe) => {
                    const input = getPotionById(recipe.inputPotionId);
                    const ingredient = getIngredientById(recipe.ingredientId);
                    if (!input || !ingredient) return null;
                    return (
                      <li
                        key={recipe.id}
                        className="flex flex-wrap items-center gap-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[13px]"
                      >
                        <Link
                          to={`/potions/${input.id}`}
                          className="font-bold text-text-primary hover:text-accent-primary"
                        >
                          {input.nameJa}
                        </Link>
                        <span className="text-outline">+</span>
                        <Link
                          to={`/ingredients/${ingredient.id}`}
                          className="font-bold text-accent-secondary hover:underline"
                        >
                          {ingredient.nameJa}
                        </Link>
                        <ArrowRight className="h-3.5 w-3.5 text-outline" />
                        <span className="font-bold text-accent-primary">{potion.nameJa}</span>
                        <Badge tone="neutral">{BREWING_KIND_LABELS[recipe.kind]}</Badge>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* 派生ポーション・触媒 */}
          <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6">
            <h2 className="font-heading text-[20px] font-bold text-text-primary">
              バリエーションと派生ポーション
            </h2>

            {!modifiers.extendIngredient &&
              !modifiers.enhanceIngredient &&
              !modifiers.splashIngredient &&
              !modifiers.lingeringIngredient &&
              derivedRecipes.length === 0 && (
                <p className="text-[14px] text-text-secondary">
                  該当するポーションが見つかりません
                </p>
              )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {modifiers.extendIngredient && (
                <Link
                  to={`/ingredients/${modifiers.extendIngredient.id}`}
                  className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
                >
                  <ItemIcon
                    src={modifiers.extendIngredient.iconPath}
                    alt={modifiers.extendIngredient.nameJa}
                    kind="ingredient"
                    size="sm"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-text-primary">
                      {modifiers.extendIngredient.nameJa}（時間延長）
                    </div>
                    <div className="text-[12px] text-text-secondary">持続時間を延長できる</div>
                  </div>
                </Link>
              )}

              {modifiers.enhanceIngredient && (
                <Link
                  to={`/ingredients/${modifiers.enhanceIngredient.id}`}
                  className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-secondary"
                >
                  <ItemIcon
                    src={modifiers.enhanceIngredient.iconPath}
                    alt={modifiers.enhanceIngredient.nameJa}
                    kind="ingredient"
                    size="sm"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-text-primary">
                      {modifiers.enhanceIngredient.nameJa}（効果強化）
                    </div>
                    <div className="text-[12px] text-text-secondary">効果レベルを強化できる</div>
                  </div>
                </Link>
              )}

              {modifiers.splashIngredient && (
                <Link
                  to={`/ingredients/${modifiers.splashIngredient.id}`}
                  className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
                >
                  <ItemIcon
                    src={modifiers.splashIngredient.iconPath}
                    alt={modifiers.splashIngredient.nameJa}
                    kind="ingredient"
                    size="sm"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-text-primary">
                      {modifiers.splashIngredient.nameJa}（スプラッシュ化）
                    </div>
                    <div className="text-[12px] text-text-secondary">スプラッシュ化する</div>
                  </div>
                </Link>
              )}

              {modifiers.lingeringIngredient && (
                <Link
                  to={`/ingredients/${modifiers.lingeringIngredient.id}`}
                  className="flex items-center gap-3 rounded-md border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-secondary"
                >
                  <ItemIcon
                    src={modifiers.lingeringIngredient.iconPath}
                    alt={modifiers.lingeringIngredient.nameJa}
                    kind="ingredient"
                    size="sm"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-text-primary">
                      {modifiers.lingeringIngredient.nameJa}（残留化）
                    </div>
                    <div className="text-[12px] text-text-secondary">
                      スプラッシュポーションを残留化する
                    </div>
                  </div>
                </Link>
              )}
            </div>

            {derivedRecipes.length > 0 && (
              <div className="mt-2 flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
                <h3 className="text-[13px] font-bold text-text-secondary">
                  このポーションから作成できる別ポーション
                </h3>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {derivedRecipes.map((recipe) => {
                    const ingredient = getIngredientById(recipe.ingredientId);
                    const output = getPotionById(recipe.outputPotionId);
                    if (!ingredient || !output) return null;
                    return (
                      <li key={recipe.id}>
                        <Link
                          to={`/potions/${output.id}`}
                          className="flex items-center justify-between gap-2 rounded-md border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
                        >
                          <div className="flex items-center gap-2">
                            <ItemIcon
                              src={output.iconPath}
                              alt={output.nameJa}
                              kind="potion"
                              color={output.color}
                              size="sm"
                            />
                            <div className="flex flex-col">
                              <span className="text-[13px] font-bold text-text-primary">
                                {output.nameJa}
                              </span>
                              <span className="text-[12px] text-accent-secondary">
                                + {ingredient.nameJa}
                              </span>
                            </div>
                          </div>
                          <Badge tone={recipe.kind === "corrupt" ? "copper" : "teal"}>
                            {BREWING_KIND_LABELS[recipe.kind]}
                          </Badge>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* 醸造ツリー */}
          <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-[20px] font-bold text-text-primary">醸造ツリー</h2>
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
                <Link
                  to={`/tree?focus=${potion.id}`}
                  className="rounded-md border border-accent-primary/50 bg-accent-primary/10 px-2.5 py-1 text-accent-primary transition-colors duration-120 hover:bg-accent-primary hover:text-accent-primary-fg"
                >
                  専用ページで中心表示
                </Link>
                <Link
                  to="/tree"
                  className="rounded-md border border-outline-variant bg-surface-low px-2.5 py-1 text-text-secondary transition-colors duration-120 hover:border-accent-primary hover:text-text-primary"
                >
                  全ポーションを表示
                </Link>
              </div>
            </div>
            <BrewingTree focusPotionId={potion.id} defaultMode="focus" />
          </section>
        </div>
      </div>

      <PotionCommandModal
        potion={potion}
        isOpen={isCommandModalOpen}
        onClose={() => setIsCommandModalOpen(false)}
      />
    </div>
  );
}
