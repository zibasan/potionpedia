import { ingredients } from "./editions/java-1.21/ingredients";
import { potions } from "./editions/java-1.21/potions";
import { recipes } from "./editions/java-1.21/recipes";
import type { BrewingRecipe, Ingredient, Potion } from "./types";

const potionMap = new Map<string, Potion>(potions.map((p) => [p.id, p]));
const ingredientMap = new Map<string, Ingredient>(ingredients.map((i) => [i.id, i]));

export function getAllPotions(): Potion[] {
  return potions;
}

export function getPotionById(id: string): Potion | undefined {
  return potionMap.get(id);
}

export function getAllIngredients(): Ingredient[] {
  return ingredients;
}

export function getIngredientById(id: string): Ingredient | undefined {
  return ingredientMap.get(id);
}

export function getAllRecipes(): BrewingRecipe[] {
  return recipes;
}

/** 指定ポーションを作るための直接レシピ */
export function getRecipesForOutput(potionId: string): BrewingRecipe[] {
  return recipes.filter((r) => r.outputPotionId === potionId);
}

/** 指定ポーションから派生するレシピ */
export function getDerivedRecipes(potionId: string): BrewingRecipe[] {
  return recipes.filter((r) => r.inputPotionId === potionId);
}

/** 指定材料を使用する全レシピ（逆引き） */
export function getRecipesByIngredient(ingredientId: string): BrewingRecipe[] {
  return recipes.filter((r) => r.ingredientId === ingredientId);
}

export interface BrewingStep {
  input: Potion;
  ingredient: Ingredient;
  output: Potion;
  recipe: BrewingRecipe;
}

/**
 * 指定ポーションに至る最短の醸造ルート（水入り瓶から開始）を返す。
 * 複数の作成経路がある場合は最初の最短経路を返す。
 */
export function getPrimaryBrewingPath(targetPotionId: string): BrewingStep[] {
  if (targetPotionId === "water") return [];
  const visited = new Set<string>([targetPotionId]);
  const queue: { id: string; steps: BrewingStep[] }[] = [{ id: targetPotionId, steps: [] }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const incoming = getRecipesForOutput(current.id);
    for (const recipe of incoming) {
      const input = potionMap.get(recipe.inputPotionId);
      const ingredient = ingredientMap.get(recipe.ingredientId);
      const output = potionMap.get(recipe.outputPotionId);
      if (!input || !ingredient || !output) continue;

      const nextSteps = [{ input, ingredient, output, recipe }, ...current.steps];
      if (input.id === "water") {
        return nextSteps;
      }
      if (!visited.has(input.id)) {
        visited.add(input.id);
        queue.push({ id: input.id, steps: nextSteps });
      }
    }
  }
  return [];
}

/** 延長・強化・スプラッシュ・残留の触媒情報を取得 */
export function getModifierSummary(potion: Potion): {
  canExtend: boolean;
  canEnhance: boolean;
  extendIngredient?: Ingredient;
  enhanceIngredient?: Ingredient;
  splashIngredient?: Ingredient;
  lingeringIngredient?: Ingredient;
} {
  return {
    canExtend: potion.canExtend,
    canEnhance: potion.canEnhance,
    extendIngredient: potion.canExtend ? ingredientMap.get("redstone") : undefined,
    enhanceIngredient: potion.canEnhance ? ingredientMap.get("glowstone_dust") : undefined,
    splashIngredient: potion.brewable ? ingredientMap.get("gunpowder") : undefined,
    lingeringIngredient: potion.brewable ? ingredientMap.get("dragon_breath") : undefined,
  };
}
