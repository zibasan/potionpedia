import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/Badge";
import { ItemIcon } from "../components/ItemIcon";
import { getAllIngredients, getRecipesByIngredient } from "../data/queries";
import type { Ingredient } from "../data/types";

const ROLE_OPTIONS: { value: "all" | Ingredient["role"]; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "base", label: "ベース触媒" },
  { value: "effect", label: "効果材料" },
  { value: "modifier", label: "延長・強化・反転" },
  { value: "container", label: "投擲・残留変換" },
];

const ROLE_TONES: Record<Ingredient["role"], "neutral" | "teal" | "copper" | "warning"> = {
  base: "teal",
  effect: "neutral",
  modifier: "copper",
  container: "warning",
};

export function IngredientsPage() {
  const allIngredients = useMemo(() => getAllIngredients(), []);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"all" | Ingredient["role"]>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allIngredients.filter((item) => {
      if (role !== "all" && item.role !== role) return false;
      if (q) {
        const hay = [
          item.nameJa,
          item.nameEn,
          item.minecraftId,
          item.description,
          item.effectSummary,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allIngredients, query, role]);

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[28px] font-bold leading-[34px] text-text-primary">
          醸造材料一覧
        </h1>
        <p className="text-[14px] text-text-secondary">
          各材料の役割と使用先ポーションを逆引きで確認できる。
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-[8px] border border-outline-variant bg-surface-lowest p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="材料名・英語名・用途で検索..."
            className="w-full rounded-[6px] border border-outline-variant bg-surface-low py-2 pl-9 pr-3 text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
                role === opt.value
                  ? "border-accent-primary bg-accent-primary/15 text-accent-primary"
                  : "border-outline-variant bg-surface-low text-text-secondary hover:border-outline hover:text-text-primary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const recipeCount = getRecipesByIngredient(item.id).length;
          return (
            <Link
              key={item.id}
              to={`/ingredients/${item.id}`}
              className="group flex flex-col justify-between gap-3 rounded-[8px] border border-outline-variant bg-surface-lowest p-4 transition-colors duration-120 hover:border-accent-secondary/70 hover:bg-surface-low"
            >
              <div className="flex items-start gap-3">
                <ItemIcon src={item.iconPath} alt={item.nameJa} kind="ingredient" size="md" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[16px] font-bold text-text-primary group-hover:text-accent-secondary">
                    {item.nameJa}
                  </h2>
                  <p className="truncate font-mono-num text-[12px] text-text-secondary">
                    {item.nameEn}
                  </p>
                </div>
              </div>

              <p className="text-[13px] leading-[19px] text-text-secondary">{item.effectSummary}</p>

              <div className="flex items-center justify-between gap-2 border-t border-outline-variant/60 pt-3">
                <Badge tone={ROLE_TONES[item.role]}>{item.roleLabel}</Badge>
                {recipeCount > 0 && (
                  <span className="font-mono-num text-[12px] text-text-secondary">
                    直接レシピ {recipeCount}件
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
