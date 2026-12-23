import { useEffect, useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, LayoutGrid, List, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/Badge";
import { ItemIcon } from "../components/ItemIcon";
import { getAllIngredients, getRecipesByIngredient } from "../data/queries";
import type { Ingredient } from "../data/types";

type ViewMode = "grid" | "list";
type SortKey = "default" | "kana" | "alpha";
type SortOrder = "asc" | "desc";

const ROLE_OPTIONS: { value: "all" | Ingredient["role"]; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "base", label: "ベース触媒" },
  { value: "effect", label: "効果材料" },
  { value: "modifier", label: "延長・強化・反転" },
  { value: "container", label: "スプラッシュ・残留変換" },
];

const ROLE_TONES: Record<Ingredient["role"], "neutral" | "teal" | "copper" | "warning"> = {
  base: "teal",
  effect: "neutral",
  modifier: "copper",
  container: "warning",
};

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "default", label: "デフォルト" },
  { value: "kana", label: "50音順" },
  { value: "alpha", label: "アルファベット順" },
];

export function IngredientsPage() {
  const allIngredients = useMemo(() => getAllIngredients(), []);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"all" | Ingredient["role"]>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allIngredients.filter((item) => {
      if (role !== "all" && item.role !== role) return false;
      if (q) {
        const hay = [
          item.nameJa,
          item.nameEn,
          item.reading,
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

    if (sortKey === "default") {
      return list;
    }

    const sorted = [...list].sort((a, b) => {
      if (sortKey === "kana") {
        return a.reading.localeCompare(b.reading, "ja");
      }
      return a.nameEn.localeCompare(b.nameEn, "en", { sensitivity: "base" });
    });

    return sortOrder === "desc" ? sorted.reverse() : sorted;
  }, [allIngredients, query, role, sortKey, sortOrder]);

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[28px] font-bold leading-8.5 text-text-primary">
          醸造材料一覧
        </h1>
        <p className="text-[14px] text-text-secondary">
          各材料の役割と使用先ポーションを逆引きで確認できる。
        </p>
      </div>

      <section className="sticky top-19 z-10 flex flex-col gap-3 rounded-lg border border-outline-variant/80 bg-surface-lowest/65 p-4 backdrop-blur-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="材料名・英語名・用途で検索..."
            className="w-full rounded-md border border-outline-variant bg-surface-low py-2 pl-9 pr-10 text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="検索条件をクリア"
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[5px] text-text-secondary transition-colors duration-120 hover:bg-surface-high hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              className={`rounded-md border px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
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

      {/* 件数・並び替え・表示切替バー */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-text-secondary">
        <span>
          該当件数: <strong className="font-mono-num text-text-primary">{filtered.length}</strong> /{" "}
          <span className="font-mono-num">{allIngredients.length}</span>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              aria-label="並び替え"
              className="rounded-md border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[12px] font-bold text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  並び替え: {opt.label}
                </option>
              ))}
            </select>

            {sortKey !== "default" && (
              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[12px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary"
                title={sortOrder === "asc" ? "降順に切り替え" : "昇順に切り替え"}
              >
                {sortOrder === "asc" ? (
                  <>
                    <ArrowDownAZ className="h-3.5 w-3.5 text-accent-primary" />
                    <span>昇順</span>
                  </>
                ) : (
                  <>
                    <ArrowUpAZ className="h-3.5 w-3.5 text-accent-secondary" />
                    <span>降順</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div
            className="inline-flex rounded-md border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="レイアウト切替"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="グリッド表示"
              aria-pressed={viewMode === "grid"}
              className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[12px] font-bold transition-colors duration-120 ${
                viewMode === "grid"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">グリッド</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="列表示"
              aria-pressed={viewMode === "list"}
              className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[12px] font-bold transition-colors duration-120 ${
                viewMode === "list"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">列</span>
            </button>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const recipeCount = getRecipesByIngredient(item.id).length;
              return (
                <Link
                  key={item.id}
                  to={`/ingredients/${item.id}`}
                  className="group flex flex-col justify-between gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-4 transition-colors duration-120 hover:border-accent-secondary/70 hover:bg-surface-low"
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

                  <p className="text-[13px] leading-4.75 text-text-secondary">
                    {item.effectSummary}
                  </p>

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
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((item) => {
              const recipeCount = getRecipesByIngredient(item.id).length;
              return (
                <Link
                  key={item.id}
                  to={`/ingredients/${item.id}`}
                  className="group flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-3 transition-colors duration-120 hover:border-accent-secondary/70 hover:bg-surface-low sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <ItemIcon src={item.iconPath} alt={item.nameJa} kind="ingredient" size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-[15px] font-bold leading-5 text-text-primary group-hover:text-accent-secondary">
                          {item.nameJa}
                        </h2>
                        <span className="truncate font-mono-num text-[12px] text-text-secondary">
                          {item.nameEn}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-text-secondary">
                        {item.effectSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                    <Badge tone={ROLE_TONES[item.role]}>{item.roleLabel}</Badge>
                    {recipeCount > 0 && (
                      <span className="rounded-md border border-outline-variant bg-surface-mid px-2 py-0.5 font-mono-num text-[12px] font-semibold text-text-secondary">
                        {recipeCount}件
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )
      ) : (
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-10 text-center text-[14px] text-text-secondary">
          条件に一致する材料が見つかりませんでした。
        </div>
      )}
    </div>
  );
}
