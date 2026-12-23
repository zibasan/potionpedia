import { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/Badge";
import { ItemIcon } from "../components/ItemIcon";
import {
  getAllPotions,
  getIngredientById,
  getPotionById,
  getRecipesByIngredient,
} from "../data/queries";
import { BREWING_KIND_LABELS } from "../data/types";

export function IngredientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ingredient = id ? getIngredientById(id) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!ingredient) {
    return (
      <div className="rounded-[8px] border border-outline-variant bg-surface-lowest p-8 text-center">
        <p className="text-[16px] font-bold text-text-primary">材料が見つかりません</p>
        <Link
          to="/ingredients"
          className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] border border-outline-variant bg-surface-low px-3 py-1.5 text-[14px] font-bold text-accent-primary hover:border-accent-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          材料一覧へ戻る
        </Link>
      </div>
    );
  }

  const recipes = getRecipesByIngredient(ingredient.id);
  const allPotions = getAllPotions();

  // 汎用触媒（延長・強化・スプラッシュ・残留）の対象ポーション一覧
  const modifierTargets =
    ingredient.id === "redstone"
      ? allPotions.filter((p) => p.canExtend)
      : ingredient.id === "glowstone_dust"
        ? allPotions.filter((p) => p.canEnhance)
        : ingredient.id === "gunpowder" || ingredient.id === "dragon_breath"
          ? allPotions.filter((p) => p.brewable)
          : [];

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div>
        <Link
          to="/ingredients"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-text-secondary transition-colors duration-120 hover:text-accent-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          醸造材料一覧へ戻る
        </Link>
      </div>

      <section className="flex flex-col gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
        <div className="flex items-start gap-4">
          <ItemIcon src={ingredient.iconPath} alt={ingredient.nameJa} kind="ingredient" size="lg" />
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-[28px] font-bold leading-[34px] text-text-primary">
              {ingredient.nameJa}
            </h1>
            <p className="font-mono-num text-[13px] text-text-secondary">
              {ingredient.nameEn} · {ingredient.minecraftId}
            </p>
            <div className="mt-1">
              <Badge tone="copper">{ingredient.roleLabel}</Badge>
            </div>
          </div>
        </div>
        <p className="text-[15px] leading-[24px] text-text-primary">{ingredient.description}</p>
        <div className="rounded-[6px] border border-outline-variant bg-surface-low px-3 py-2 text-[13px] text-text-secondary">
          <strong className="text-text-primary">変化の概要: </strong>
          {ingredient.effectSummary}
        </div>
      </section>

      {recipes.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
          <h2 className="font-heading text-[20px] font-bold text-text-primary">
            この材料を使用する醸造レシピ（逆引き）
          </h2>
          <ul className="flex flex-col gap-2">
            {recipes.map((recipe) => {
              const input = getPotionById(recipe.inputPotionId);
              const output = getPotionById(recipe.outputPotionId);
              if (!input || !output) return null;
              return (
                <li
                  key={recipe.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-outline-variant bg-surface-low p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/potions/${input.id}`}
                      className="flex items-center gap-2 font-bold text-text-primary hover:text-accent-primary"
                    >
                      <ItemIcon
                        src={input.iconPath}
                        alt={input.nameJa}
                        kind="potion"
                        color={input.color}
                        size="sm"
                      />
                      <span>{input.nameJa}</span>
                    </Link>
                    <span className="text-outline">+</span>
                    <span className="font-bold text-accent-secondary">{ingredient.nameJa}</span>
                    <ArrowRight className="h-4 w-4 text-outline" />
                    <Link
                      to={`/potions/${output.id}`}
                      className="flex items-center gap-2 font-bold text-accent-primary hover:underline"
                    >
                      <ItemIcon
                        src={output.iconPath}
                        alt={output.nameJa}
                        kind="potion"
                        color={output.color}
                        size="sm"
                      />
                      <span>{output.nameJa}</span>
                    </Link>
                  </div>
                  <Badge tone={recipe.kind === "corrupt" ? "copper" : "teal"}>
                    {BREWING_KIND_LABELS[recipe.kind]}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {modifierTargets.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[8px] border border-outline-variant bg-surface-lowest p-6">
          <h2 className="font-heading text-[20px] font-bold text-text-primary">
            対象ポーション一覧（{modifierTargets.length}件）
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {modifierTargets.map((potion) => (
              <Link
                key={potion.id}
                to={`/potions/${potion.id}`}
                className="flex items-center gap-2.5 rounded-[6px] border border-outline-variant bg-surface-low p-2.5 transition-colors duration-120 hover:border-accent-primary"
              >
                <ItemIcon
                  src={potion.iconPath}
                  alt={potion.nameJa}
                  kind="potion"
                  color={potion.color}
                  size="sm"
                />
                <span className="truncate text-[13px] font-bold text-text-primary">
                  {potion.nameJa}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
