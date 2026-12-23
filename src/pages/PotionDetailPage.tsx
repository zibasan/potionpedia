import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/Badge";
import { BrewingFlow } from "../components/BrewingFlow";
import { ItemIcon } from "../components/ItemIcon";
import {
  getDerivedRecipes,
  getIngredientById,
  getModifierSummary,
  getPotionById,
  getPrimaryBrewingPath,
  getRecipesForOutput,
} from "../data/queries";
import { BREWING_KIND_LABELS, CATEGORY_LABELS, type PotionTier } from "../data/types";

const TIER_LABELS: Record<PotionTier, string> = {
  base: "基本",
  extended: "延長（レッドストーン）",
  enhanced: "強化（グロウストーン）",
};

export function PotionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const potion = id ? getPotionById(id) : undefined;

  if (!potion) {
    return (
      <div className="rounded-[8px] border border-outline-variant bg-surface-lowest p-8 text-center">
        <p className="text-[16px] font-bold text-text-primary">ポーションが見つかりません</p>
        <Link
          to="/potions"
          className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-outline-variant bg-surface-low px-3 py-1.5 text-[14px] font-bold text-accent-primary hover:border-accent-primary"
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

      {/* ヘッダーカード */}
      <section className="flex flex-col gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <ItemIcon
              src={potion.iconPath}
              alt={potion.nameJa}
              kind="potion"
              color={potion.color}
              size="lg"
            />
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-[28px] font-bold leading-[34px] text-text-primary">
                  {potion.nameJa}
                </h1>
                {!potion.brewable && <Badge tone="error">醸造不可</Badge>}
                {potion.introducedIn && (
                  <Badge tone="neutral" mono>
                    追加: {potion.introducedIn}
                  </Badge>
                )}
              </div>
              <p className="font-mono-num text-[13px] text-text-secondary">
                {potion.nameEn} · {potion.minecraftId}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Badge tone="teal">{CATEGORY_LABELS[potion.category]}</Badge>
                <Badge tone={potion.canExtend ? "teal" : "neutral"}>
                  {potion.canExtend ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                  延長{potion.canExtend ? "可" : "不可"}
                </Badge>
                <Badge tone={potion.canEnhance ? "copper" : "neutral"}>
                  {potion.canEnhance ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                  強化{potion.canEnhance ? "可" : "不可"}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[15px] leading-[24px] text-text-primary">{potion.description}</p>
        {potion.unbrewableReason && (
          <div className="rounded-[6px] border border-status-error/40 bg-status-error/10 px-3 py-2 text-[13px] text-status-error">
            {potion.unbrewableReason}
          </div>
        )}
      </section>

      {/* バリエーション比較テーブル */}
      <section className="flex flex-col gap-3 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
        <h2 className="font-heading text-[20px] font-bold text-text-primary">
          バリエーション比較（通常・スプラッシュ・残留）
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-outline-variant text-[12px] font-bold text-text-secondary">
                <th className="py-2 pr-4">種類</th>
                <th className="py-2 px-4">効果レベル</th>
                <th className="py-2 px-4">通常</th>
                <th className="py-2 px-4">スプラッシュ</th>
                <th className="py-2 px-4">残留</th>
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
                  <td className="py-3 px-4 font-mono-num text-accent-primary">
                    {variant.durationLabel.normal}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-accent-primary">
                    {variant.durationLabel.splash}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-accent-secondary">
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
      </section>

      {/* 醸造レシピ */}
      <section className="flex flex-col gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-[20px] font-bold text-text-primary">
            醸造レシピ（基本ルート）
          </h2>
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
                    className="flex flex-wrap items-center gap-2 rounded-[6px] border border-outline-variant bg-surface-low px-3 py-2 text-[13px]"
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
      <section className="flex flex-col gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
        <h2 className="font-heading text-[20px] font-bold text-text-primary">
          派生ポーション・触媒による変化
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {modifiers.extendIngredient && (
            <Link
              to={`/ingredients/${modifiers.extendIngredient.id}`}
              className="flex items-center gap-3 rounded-[6px] border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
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
              className="flex items-center gap-3 rounded-[6px] border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-secondary"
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
              className="flex items-center gap-3 rounded-[6px] border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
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
                <div className="text-[12px] text-text-secondary">投擲可能な形態へ変換</div>
              </div>
            </Link>
          )}

          {modifiers.lingeringIngredient && (
            <Link
              to={`/ingredients/${modifiers.lingeringIngredient.id}`}
              className="flex items-center gap-3 rounded-[6px] border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-secondary"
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
                  スプラッシュ版を残留形態へ変換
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
                      className="flex items-center justify-between gap-2 rounded-[6px] border border-outline-variant bg-surface-low p-3 transition-colors duration-120 hover:border-accent-primary"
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
    </div>
  );
}
