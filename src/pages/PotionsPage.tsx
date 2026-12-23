import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { PotionCard } from "../components/PotionCard";
import { getAllPotions } from "../data/queries";
import { CATEGORY_LABELS, type PotionCategory, type PotionForm } from "../data/types";

const FORM_OPTIONS: { value: PotionForm; label: string }[] = [
  { value: "normal", label: "通常" },
  { value: "splash", label: "スプラッシュ" },
  { value: "lingering", label: "残留" },
];

const CATEGORY_OPTIONS: { value: "all" | PotionCategory; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "base", label: CATEGORY_LABELS.base },
  { value: "positive", label: CATEGORY_LABELS.positive },
  { value: "negative", label: CATEGORY_LABELS.negative },
  { value: "mixed", label: CATEGORY_LABELS.mixed },
  { value: "utility", label: CATEGORY_LABELS.utility },
];

export function PotionsPage() {
  const allPotions = useMemo(() => getAllPotions(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | PotionCategory>("all");
  const [form, setForm] = useState<PotionForm>("normal");
  const [onlyExtendable, setOnlyExtendable] = useState(false);
  const [onlyEnhanceable, setOnlyEnhanceable] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPotions.filter((potion) => {
      if (category !== "all" && potion.category !== category) return false;
      if (onlyExtendable && !potion.canExtend) return false;
      if (onlyEnhanceable && !potion.canEnhance) return false;
      if (q) {
        const hay = [
          potion.nameJa,
          potion.nameEn,
          potion.minecraftId,
          potion.summary,
          potion.description,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPotions, category, onlyExtendable, onlyEnhanceable, query]);

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[28px] font-bold leading-[34px] text-text-primary">
          ポーション一覧
        </h1>
        <p className="text-[14px] text-text-secondary">
          Minecraft Java Edition 1.21 準拠のポーション効果・持続時間・強化可否を一覧で確認できる。
        </p>
      </div>

      {/* 検索・フィルターバー */}
      <section className="flex flex-col gap-4 rounded-[8px] border border-outline-variant bg-surface-lowest p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="名前・英語名・効果で検索..."
              className="w-full rounded-[6px] border border-outline-variant bg-surface-low py-2 pl-9 pr-3 text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
            />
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

      <div className="flex items-center justify-between text-[13px] text-text-secondary">
        <span>
          該当件数: <strong className="font-mono-num text-text-primary">{filtered.length}</strong> /{" "}
          <span className="font-mono-num">{allPotions.length}</span>
        </span>
        <span className="font-mono-num text-[12px]">
          表示形式: {FORM_OPTIONS.find((f) => f.value === form)?.label}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((potion) => (
            <PotionCard key={potion.id} potion={potion} form={form} />
          ))}
        </div>
      ) : (
        <div className="rounded-[8px] border border-outline-variant bg-surface-lowest p-10 text-center text-[14px] text-text-secondary">
          条件に一致するポーションが見つかりませんでした。
        </div>
      )}
    </div>
  );
}
