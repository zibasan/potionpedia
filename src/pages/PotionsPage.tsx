import { useMemo, useState } from "react";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PotionCard } from "../components/PotionCard";
import { getAllPotions } from "../data/queries";
import {
  CATEGORY_LABELS,
  type PotionCategory,
  type PotionForm,
  type PotionTier,
} from "../data/types";

type ViewMode = "grid" | "list";
type SortKey = "default" | "kana" | "alpha";
type SortOrder = "asc" | "desc";

const FORM_OPTIONS: { value: PotionForm; label: string }[] = [
  { value: "normal", label: "通常" },
  { value: "splash", label: "スプラッシュ" },
  { value: "lingering", label: "残留" },
];

const TIER_OPTIONS: { value: PotionTier; label: string }[] = [
  { value: "base", label: "基本" },
  { value: "extended", label: "延長" },
  { value: "enhanced", label: "強化" },
];

const CATEGORY_OPTIONS: { value: "all" | PotionCategory; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "base", label: CATEGORY_LABELS.base },
  { value: "buff", label: CATEGORY_LABELS.buff },
  { value: "debuff", label: CATEGORY_LABELS.debuff },
  { value: "other", label: CATEGORY_LABELS.other },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "default", label: "デフォルト" },
  { value: "kana", label: "50音順" },
  { value: "alpha", label: "アルファベット順" },
];

export function PotionsPage() {
  const allPotions = useMemo(() => getAllPotions(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | PotionCategory>("all");
  const [form, setForm] = useState<PotionForm>("normal");
  const [tier, setTier] = useState<PotionTier>("base");
  const [onlyExtendable, setOnlyExtendable] = useState(false);
  const [onlyEnhanceable, setOnlyEnhanceable] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allPotions.filter((potion) => {
      if (category !== "all" && potion.category !== category) return false;
      if (onlyExtendable && !potion.canExtend) return false;
      if (onlyEnhanceable && !potion.canEnhance) return false;
      if (q) {
        const hay = [
          potion.nameJa,
          potion.nameEn,
          potion.reading,
          ...potion.effectId,
          potion.summary,
          potion.description,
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
  }, [allPotions, category, onlyExtendable, onlyEnhanceable, query, sortKey, sortOrder]);

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[28px] font-bold leading-[34px] text-text-primary">
          ポーション一覧
        </h1>
        <p className="text-[14px] text-text-secondary">
          Minecraft Java Edition 26.4 準拠のポーション効果・持続時間・強化可否を一覧で確認できる。
        </p>
      </div>

      {/* 検索・フィルターバー */}
      <section className="sticky top-[76px] z-10 flex flex-col gap-4 rounded-[8px] border border-outline-variant/80 bg-surface-lowest/65 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="名前・英語名・効果で検索..."
              className="w-full rounded-[6px] border border-outline-variant bg-surface-low py-2 pl-9 pr-10 text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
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

          {/* 容器切替 */}
          <div
            className="inline-flex rounded-[6px] border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="容器の種類"
          >
            {FORM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(opt.value)}
                className={`rounded-[4px] px-3 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
                  form === opt.value
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* ティア切替（基本・延長・強化） */}
          <div
            className="inline-flex rounded-[6px] border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="効果の段階"
          >
            {TIER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTier(opt.value)}
                className={`rounded-[4px] px-3 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
                  tier === opt.value
                    ? "bg-accent-secondary text-accent-secondary-fg"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
                  category === opt.value
                    ? "border-accent-primary bg-accent-primary/15 text-accent-primary"
                    : "border-outline-variant bg-surface-low text-text-secondary hover:border-outline hover:text-text-primary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-outline" />
            <button
              type="button"
              onClick={() => setOnlyExtendable((v) => !v)}
              className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
                onlyExtendable
                  ? "border-accent-primary bg-accent-primary/15 text-accent-primary"
                  : "border-outline-variant bg-surface-low text-text-secondary hover:border-outline"
              }`}
            >
              延長可のみ
            </button>
            <button
              type="button"
              onClick={() => setOnlyEnhanceable((v) => !v)}
              className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
                onlyEnhanceable
                  ? "border-accent-secondary bg-accent-secondary/15 text-accent-secondary"
                  : "border-outline-variant bg-surface-low text-text-secondary hover:border-outline"
              }`}
            >
              強化可のみ
            </button>
          </div>
        </div>
      </section>

      {/* 件数・並び替え・表示切替バー */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-text-secondary">
        <div className="flex items-center gap-3">
          <span>
            該当件数: <strong className="font-mono-num text-text-primary">{filtered.length}</strong>{" "}
            / <span className="font-mono-num">{allPotions.length}</span>
          </span>
          <span className="font-mono-num text-[12px]">
            表示形式: {FORM_OPTIONS.find((f) => f.value === form)?.label} /{" "}
            {TIER_OPTIONS.find((t) => t.value === tier)?.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 並び替え */}
          <div className="flex items-center gap-1.5">
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              aria-label="並び替え"
              className="rounded-[6px] border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[12px] font-bold text-text-primary focus:border-accent-primary focus:outline-none"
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
                className="inline-flex items-center gap-1 rounded-[6px] border border-outline-variant bg-surface-low px-2.5 py-1.5 text-[12px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary"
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

          {/* グリッド / 列表示切替 */}
          <div
            className="inline-flex rounded-[6px] border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="レイアウト切替"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="グリッド表示"
              aria-pressed={viewMode === "grid"}
              className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[12px] font-bold transition-colors duration-120 ${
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
              className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[12px] font-bold transition-colors duration-120 ${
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
            {filtered.map((potion) => (
              <PotionCard key={potion.id} potion={potion} form={form} tier={tier} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((potion) => (
              <PotionCard key={potion.id} potion={potion} form={form} tier={tier} layout="list" />
            ))}
          </div>
        )
      ) : (
        <div className="rounded-[8px] border border-outline-variant bg-surface-lowest p-10 text-center text-[14px] text-text-secondary">
          条件に一致するポーションが見つかりませんでした。
        </div>
      )}
    </div>
  );
}
