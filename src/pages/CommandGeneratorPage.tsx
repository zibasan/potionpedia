import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Plus, Search, Terminal, Trash2 } from "lucide-react";
import { ItemIcon } from "../components/ItemIcon";
import { ALL_EFFECTS } from "../data/effects";
import { getAllPotions } from "../data/queries";
import type { PotionForm, PotionTier } from "../data/types";

type GeneratorMode = "preset" | "custom";

interface CustomEffectEntry {
  uid: string;
  effectId: string;
  amplifier: string;
  durationSec: string;
  showParticles: boolean;
  showIcons: boolean;
}

const FORM_OPTIONS: { value: PotionForm; label: string; itemId: string }[] = [
  { value: "normal", label: "通常", itemId: "potion" },
  { value: "splash", label: "スプラッシュ", itemId: "splash_potion" },
  { value: "lingering", label: "残留", itemId: "lingering_potion" },
];

const TIER_OPTIONS: { value: PotionTier; label: string }[] = [
  { value: "base", label: "基本" },
  { value: "extended", label: "延長" },
  { value: "enhanced", label: "強化" },
];

const TARGET_PRESETS = ["@s", "@p", "@a", "@r", "@n"];

function getMinecraftPotionContentId(potionId: string, tier: PotionTier): string {
  if (tier === "extended") return `minecraft:long_${potionId}`;
  if (tier === "enhanced") return `minecraft:strong_${potionId}`;
  return `minecraft:${potionId}`;
}

function hexToDecimalColor(hex: string): number {
  const clean = hex.replace(/^#/, "");
  const parsed = Number.parseInt(clean, 16);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDurationDisplay(rawSec: string): string {
  if (rawSec.toString() === "-1") return "無限";
  const parsed = Number.parseFloat(rawSec);
  const sec = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  if (sec <= 60) {
    return `${rawSec}秒`;
  }
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return `${hh}:${mm}:${ss} (${sec}秒)`;
}

function getEffectTextClass(type: "buff" | "debuff" | "neutral" | undefined): string {
  if (type === "buff") return "text-sky-400";
  if (type === "debuff") return "text-red-400";
  if (type === "neutral") return "text-amber-200";
  return "text-text-primary";
}

function getEffectIconColor(type: "buff" | "debuff" | "neutral"): string {
  if (type === "buff") return "#38bdf8";
  if (type === "neutral") return "#fde68a";
  return "#f87171";
}

function createEffectEntry(effectId = "minecraft:speed"): CustomEffectEntry {
  return {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    effectId,
    amplifier: "1",
    durationSec: "30",
    showParticles: true,
    showIcons: true,
  };
}

export function CommandGeneratorPage() {
  const potions = useMemo(() => getAllPotions(), []);

  const [mode, setMode] = useState<GeneratorMode>("preset");
  const [potionId, setPotionId] = useState<string>(
    potions.find((p) => p.id === "swiftness")?.id ?? potions[0]?.id ?? "water",
  );
  const [form, setForm] = useState<PotionForm>("normal");
  const [tier, setTier] = useState<PotionTier>("base");
  const [customName, setCustomName] = useState("");
  const [target, setTarget] = useState("@s");
  const [count, setCount] = useState("1");

  // カスタムエフェクトモード用（複数対応）
  const [autoColor, setAutoColor] = useState(false);
  const [customColorHex, setCustomColorHex] = useState("#33ebff");
  const [customEffects, setCustomEffects] = useState<CustomEffectEntry[]>(() => [
    createEffectEntry(ALL_EFFECTS[0]?.id ?? "minecraft:speed"),
  ]);
  const [selectedUid, setSelectedUid] = useState<string>(() => customEffects[0]?.uid ?? "");
  const [isEffectMenuOpen, setIsEffectMenuOpen] = useState(false);
  const [effectSearch, setEffectSearch] = useState("");
  const effectMenuRef = useRef<HTMLDivElement | null>(null);
  const effectSearchInputRef = useRef<HTMLInputElement | null>(null);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const selectedPotion = useMemo(
    () => potions.find((p) => p.id === potionId) ?? potions[0],
    [potions, potionId],
  );

  // 編集中エントリ（選択UIDがなければ先頭）
  const activeEntry = useMemo(
    () => customEffects.find((e) => e.uid === selectedUid) ?? customEffects[0],
    [customEffects, selectedUid],
  );

  const selectedEffect = useMemo(
    () =>
      ALL_EFFECTS.find((e) => e.id === (activeEntry?.effectId ?? "minecraft:speed")) ??
      ALL_EFFECTS[0],
    [activeEntry],
  );

  const filteredEffects = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    if (!q) return ALL_EFFECTS;
    return ALL_EFFECTS.filter(
      (e) =>
        e.nameJa.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.key.toLowerCase().includes(q),
    );
  }, [effectSearch]);

  useEffect(() => {
    if (!isEffectMenuOpen) return;
    effectSearchInputRef.current?.focus();
    const onPointerDown = (e: MouseEvent) => {
      if (effectMenuRef.current && !effectMenuRef.current.contains(e.target as Node)) {
        setIsEffectMenuOpen(false);
        setEffectSearch("");
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [isEffectMenuOpen]);

  const updateActiveEntry = (patch: Partial<Omit<CustomEffectEntry, "uid">>) => {
    if (!activeEntry) return;
    setCustomEffects((prev) =>
      prev.map((item) => (item.uid === activeEntry.uid ? { ...item, ...patch } : item)),
    );
  };

  const handleAddEffect = () => {
    const usedIds = new Set(customEffects.map((e) => e.effectId));
    const nextDefault =
      ALL_EFFECTS.find((e) => !usedIds.has(e.id))?.id ?? ALL_EFFECTS[0]?.id ?? "minecraft:speed";
    const next = createEffectEntry(nextDefault);
    setCustomEffects((prev) => [...prev, next]);
    setSelectedUid(next.uid);
    setIsEffectMenuOpen(false);
    setEffectSearch("");
  };

  const handleRemoveEffect = (uid: string) => {
    setCustomEffects((prev) => {
      const next = prev.filter((item) => item.uid !== uid);
      if (selectedUid === uid) {
        setSelectedUid(next[0]?.uid ?? "");
      }
      return next;
    });
  };

  const decimalColor = useMemo(() => hexToDecimalColor(customColorHex), [customColorHex]);

  const generatedCommand = useMemo(() => {
    const formItem = FORM_OPTIONS.find((opt) => opt.value === form)?.itemId ?? "potion";
    const safeTarget = target.trim() || "@s";
    const parsedCount = Number.parseInt(count, 10);
    const safeCount = Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 1;

    const trimmedName = customName.trim();
    const escapedName = trimmedName.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const customNamePart = trimmedName ? `,custom_name="${escapedName}"` : "";

    if (mode === "custom") {
      const serialized = customEffects
        .map((entry) => {
          const parsedAmp = Number.parseInt(entry.amplifier, 10);
          const safeAmp = Number.isFinite(parsedAmp) && parsedAmp >= 0 ? parsedAmp : 0;
          const parsedSec = Number.parseFloat(entry.durationSec);
          const safeTicks =
            Number.isFinite(parsedSec) && parsedSec >= 0 ? Math.round(parsedSec * 20) : -1;
          return `{id:"${entry.effectId}",amplifier:${safeAmp - 1},duration:${safeTicks},show_particles:${entry.showParticles},show_icons:${entry.showIcons}}`;
        })
        .join(",");

      const colorPart = autoColor ? "" : `custom_color:${decimalColor},`;
      return `/give ${safeTarget} minecraft:${formItem}[minecraft:potion_contents={${colorPart}custom_effects:[${serialized}]}${customNamePart}] ${safeCount}`;
    }

    const contentId = getMinecraftPotionContentId(potionId, tier);
    return `/give ${safeTarget} ${formItem}[potion_contents={potion:"${contentId}"}${customNamePart}] ${safeCount}`;
  }, [
    autoColor,
    count,
    customEffects,
    customName,
    decimalColor,
    form,
    mode,
    potionId,
    target,
    tier,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // クリップボードAPIが使えない環境は無視
    }
  };

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-6 w-6 text-accent-primary" />
          <h1 className="font-heading text-[28px] font-bold leading-8.5 text-text-primary">
            コマンド生成
          </h1>
        </div>
        <p className="text-[14px] text-text-secondary">
          Minecraft Java Edition 向けの /give
          ポーションコマンドを生成してワンクリックでコピーできる。
        </p>
      </div>

      {/* モード切り替え */}
      <div
        className="inline-flex w-fit rounded-md border border-outline-variant bg-surface-lowest p-0.5"
        role="group"
        aria-label="生成モード"
      >
        <button
          type="button"
          onClick={() => setMode("preset")}
          className={`rounded-sm px-4 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
            mode === "preset"
              ? "bg-accent-primary text-accent-primary-fg"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          既存のポーション
        </button>
        <button
          type="button"
          onClick={() => setMode("custom")}
          className={`rounded-sm px-4 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
            mode === "custom"
              ? "bg-accent-primary text-accent-primary-fg"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          カスタムエフェクト
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px] lg:items-start">
        {/* 入力フォーム */}
        <section className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-6">
          {/* ポーションの種類 & 延長・強化 */}
          <div className="flex flex-wrap items-start gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-bold text-text-primary">ポーションの種類</span>
              <div
                className="inline-flex w-fit rounded-md border border-outline-variant bg-surface-low p-0.5"
                role="group"
                aria-label="ポーションの種類"
              >
                {FORM_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm(opt.value)}
                    className={`rounded-sm px-4 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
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

            {mode === "preset" && (
              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-bold text-text-primary">延長・強化</span>
                <div
                  className="inline-flex w-fit rounded-md border border-outline-variant bg-surface-low p-0.5"
                  role="group"
                  aria-label="延長・強化"
                >
                  {TIER_OPTIONS.map((opt) => {
                    const disabled =
                      (opt.value === "extended" && !selectedPotion?.canExtend) ||
                      (opt.value === "enhanced" && !selectedPotion?.canEnhance);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={disabled}
                        onClick={() => setTier(opt.value)}
                        className={`rounded-sm px-4 py-1.5 text-[13px] font-bold transition-colors duration-120 disabled:opacity-35 ${
                          tier === opt.value
                            ? "bg-accent-secondary text-accent-secondary-fg"
                            : "text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ポーションの名前（custom_name） */}
          <div className="flex flex-col gap-2">
            <label htmlFor="cmd-custom-name" className="text-[13px] font-bold text-text-primary">
              ポーションの名前 (任意)
            </label>
            <input
              id="cmd-custom-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="My Awesome Potion"
              className="w-full rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
            />
          </div>

          {mode === "preset" ? (
            /* 既存ポーションID */
            <div className="flex flex-col gap-2">
              <label htmlFor="cmd-potion" className="text-[13px] font-bold text-text-primary">
                ポーションID
              </label>
              <div className="flex items-center gap-3">
                {selectedPotion && (
                  <ItemIcon
                    src={selectedPotion.iconPath}
                    alt={selectedPotion.nameJa}
                    kind="potion"
                    color={selectedPotion.color}
                    form={form}
                    size="md"
                  />
                )}
                <select
                  id="cmd-potion"
                  value={potionId}
                  onChange={(e) => {
                    const nextPotionId = e.target.value;
                    const nextPotion = potions.find((p) => p.id === nextPotionId);
                    setPotionId(nextPotionId);
                    if (tier === "extended" && !nextPotion?.canExtend) setTier("base");
                    if (tier === "enhanced" && !nextPotion?.canEnhance) setTier("base");
                  }}
                  className="w-full rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[14px] text-text-primary focus:border-accent-primary focus:outline-none"
                >
                  {potions
                    .filter((e) => e.id !== "uncraftable")
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nameJa}（minecraft:{p.id}）
                      </option>
                    ))}
                </select>
              </div>
            </div>
          ) : (
            /* カスタムエフェクト設定 */
            <>
              {/* 液の色 + エフェクト追加ボタン */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="cmd-color" className="text-[13px] font-bold text-text-primary">
                    液の色
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      className={`flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-low px-2.5 py-1.5 transition-opacity duration-120 ${
                        autoColor ? "opacity-45" : ""
                      }`}
                    >
                      <ItemIcon
                        src=""
                        alt="カスタムポーション"
                        kind="potion"
                        color={autoColor ? "#6BD8CB" : customColorHex}
                        form={form}
                        size="sm"
                      />
                      <input
                        id="cmd-color"
                        type="color"
                        disabled={autoColor}
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        className="h-7 w-9 cursor-pointer rounded border border-outline-variant bg-transparent p-0 disabled:cursor-not-allowed"
                      />
                      <div className="flex flex-col leading-tight">
                        <span className="font-mono-num text-[12px] font-bold uppercase text-text-primary">
                          {autoColor ? "自動" : customColorHex}
                        </span>
                        <span className="font-mono-num text-[11px] text-text-secondary">
                          {autoColor ? "ゲーム側で自動指定" : decimalColor}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={autoColor}
                      onClick={() => setAutoColor((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[13px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary/60"
                    >
                      <span
                        className={`flex h-4.5 w-4.5 items-center justify-center rounded-sm border transition-colors duration-120 ${
                          autoColor
                            ? "border-accent-primary bg-accent-primary text-accent-primary-fg"
                            : "border-outline bg-canvas"
                        }`}
                      >
                        {autoColor && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span>自動で指定</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddEffect}
                  className="inline-flex items-center gap-1.5 rounded-md border border-accent-primary/50 bg-accent-primary/10 px-3.5 py-2 text-[13px] font-bold text-accent-primary transition-colors duration-120 hover:bg-accent-primary hover:text-accent-primary-fg"
                >
                  <Plus className="h-4 w-4" />
                  <span>エフェクトを追加</span>
                </button>
              </div>

              {activeEntry ? (
                <div className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-low/50 p-4">
                  {/* 検索可能な効果IDドロップダウン */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[13px] font-bold text-text-primary">効果ID</span>
                    <div ref={effectMenuRef} className="relative">
                      {!isEffectMenuOpen ? (
                        <button
                          type="button"
                          onClick={() => setIsEffectMenuOpen(true)}
                          aria-haspopup="listbox"
                          aria-expanded={false}
                          className="flex w-full items-center justify-between gap-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-left text-[14px] text-text-primary transition-colors duration-120 hover:border-outline focus:border-accent-primary focus:outline-none"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            {selectedEffect && (
                              <ItemIcon
                                src={selectedEffect.iconPath}
                                alt={selectedEffect.nameJa}
                                kind="effect"
                                color={getEffectIconColor(selectedEffect.type)}
                                size="sm"
                                className="h-6 w-6"
                              />
                            )}
                            <span
                              className={`truncate font-bold ${getEffectTextClass(selectedEffect?.type)}`}
                            >
                              {selectedEffect?.nameJa}
                            </span>
                            <span className="hidden truncate font-mono-num text-[12px] text-text-secondary sm:inline">
                              {selectedEffect?.id}
                            </span>
                          </span>
                          <ChevronDown className="h-4 w-4 shrink-0 text-outline" />
                        </button>
                      ) : (
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-primary" />
                          <input
                            ref={effectSearchInputRef}
                            type="search"
                            value={effectSearch}
                            onChange={(e) => setEffectSearch(e.target.value)}
                            placeholder="エフェクト名・IDで検索..."
                            className="w-full rounded-md border border-accent-primary bg-surface-low py-2 pl-9 pr-3 text-[14px] text-text-primary placeholder:text-outline focus:outline-none"
                          />
                        </div>
                      )}

                      {isEffectMenuOpen && (
                        <ul
                          role="listbox"
                          aria-label="効果ID"
                          className="absolute left-0 right-0 z-30 mt-1 max-h-72 overflow-y-auto rounded-md border border-outline-variant bg-surface-lowest p-1"
                        >
                          {filteredEffects.length > 0 ? (
                            filteredEffects.map((effect) => {
                              const isSelected = effect.id === activeEntry.effectId;
                              return (
                                <li key={effect.id} role="option" aria-selected={isSelected}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateActiveEntry({ effectId: effect.id });
                                      setIsEffectMenuOpen(false);
                                      setEffectSearch("");
                                    }}
                                    className={`flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left transition-colors duration-120 ${
                                      isSelected
                                        ? "bg-accent-primary/15 text-accent-primary"
                                        : "text-text-primary hover:bg-surface-mid"
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                      <ItemIcon
                                        src={effect.iconPath}
                                        alt={effect.nameJa}
                                        kind="effect"
                                        color={getEffectIconColor(effect.type)}
                                        size="sm"
                                        className="h-6 w-6"
                                      />
                                      <span
                                        className={`truncate text-[13px] font-bold ${
                                          isSelected
                                            ? "text-accent-primary"
                                            : getEffectTextClass(effect.type)
                                        }`}
                                      >
                                        {effect.nameJa}
                                      </span>
                                      <span className="truncate font-mono-num text-[11px] text-text-secondary">
                                        {effect.id}
                                      </span>
                                    </span>
                                    {isSelected && (
                                      <Check className="h-4 w-4 shrink-0 text-accent-primary" />
                                    )}
                                  </button>
                                </li>
                              );
                            })
                          ) : (
                            <li className="px-3 py-4 text-center text-[13px] text-text-secondary">
                              一致するエフェクトがありません
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* レベル */}
                    <div className="flex flex-col gap-2">
                      <label htmlFor="cmd-amp" className="text-[13px] font-bold text-text-primary">
                        レベル (値 - 1)
                      </label>
                      <input
                        id="cmd-amp"
                        type="number"
                        min={1}
                        step={1}
                        max={256}
                        value={activeEntry.amplifier}
                        placeholder="1 - 256"
                        onChange={(e) => updateActiveEntry({ amplifier: e.target.value })}
                        className="w-full rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-mono-num text-[14px] text-text-primary focus:border-accent-primary focus:outline-none"
                      />
                    </div>

                    {/* 効果時間（秒） */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="cmd-duration"
                        className="text-[13px] font-bold text-text-primary"
                      >
                        効果時間 (秒, -1で無限)
                      </label>
                      <input
                        id="cmd-duration"
                        type="number"
                        min={-1}
                        step={1}
                        max={49999999}
                        value={activeEntry.durationSec}
                        onChange={(e) => updateActiveEntry({ durationSec: e.target.value })}
                        className="w-full rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-mono-num text-[14px] text-text-primary focus:border-accent-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* カスタムチェックボックス */}
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={activeEntry.showParticles}
                      onClick={() =>
                        updateActiveEntry({ showParticles: !activeEntry.showParticles })
                      }
                      className="inline-flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[13px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary/60"
                    >
                      <span
                        className={`flex h-4.5 w-4.5 items-center justify-center rounded-sm border transition-colors duration-120 ${
                          activeEntry.showParticles
                            ? "border-accent-primary bg-accent-primary text-accent-primary-fg"
                            : "border-outline bg-canvas"
                        }`}
                      >
                        {activeEntry.showParticles && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                      <span>パーティクルを表示</span>
                    </button>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={activeEntry.showIcons}
                      onClick={() => updateActiveEntry({ showIcons: !activeEntry.showIcons })}
                      className="inline-flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-low px-3 py-2 text-[13px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary/60"
                    >
                      <span
                        className={`flex h-4.5 w-4.5 items-center justify-center rounded-sm border transition-colors duration-120 ${
                          activeEntry.showIcons
                            ? "border-accent-primary bg-accent-primary text-accent-primary-fg"
                            : "border-outline bg-canvas"
                        }`}
                      >
                        {activeEntry.showIcons && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span>アイコンを表示</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-md border border-outline-variant bg-surface-low/50 p-6 text-center text-[13px] text-text-secondary">
                  「エフェクトを追加」ボタンからエフェクトを追加してください。
                </div>
              )}
            </>
          )}

          {/* 付与対象 */}
          <div className="flex flex-col gap-2">
            <label htmlFor="cmd-target" className="text-[13px] font-bold text-text-primary">
              付与対象
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="cmd-target"
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="@s / @p / @a / プレイヤー名"
                className="min-w-45 flex-1 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-mono-num text-[14px] text-text-primary placeholder:text-outline focus:border-accent-primary focus:outline-none"
              />
              <div className="flex items-center gap-1">
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTarget(preset)}
                    className={`rounded-md border px-2.5 py-1.5 font-mono-num text-[12px] font-bold transition-colors duration-120 ${
                      target === preset
                        ? "border-accent-primary bg-accent-primary/15 text-accent-primary"
                        : "border-outline-variant bg-surface-low text-text-secondary hover:border-outline hover:text-text-primary"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 個数 */}
          <div className="flex max-w-45 flex-col gap-2">
            <label htmlFor="cmd-count" className="text-[13px] font-bold text-text-primary">
              個数
            </label>
            <input
              id="cmd-count"
              type="number"
              min={1}
              step={1}
              max={100}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-full rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-mono-num text-[14px] text-text-primary focus:border-accent-primary focus:outline-none"
            />
          </div>
        </section>

        {/* 右カラム：追加済みエフェクト一覧 & 生成結果 */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-19">
          {mode === "custom" && (
            <section className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-[16px] font-bold text-text-primary">
                  追加されたエフェクト（{customEffects.length}）
                </h2>
              </div>

              {customEffects.length > 0 ? (
                <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
                  {customEffects.map((entry) => {
                    const meta = ALL_EFFECTS.find((e) => e.id === entry.effectId);
                    const isActive = activeEntry?.uid === entry.uid;
                    return (
                      <li key={entry.uid}>
                        <div
                          onClick={() => setSelectedUid(entry.uid)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedUid(entry.uid);
                            }
                          }}
                          className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 transition-colors duration-120 ${
                            isActive
                              ? "border-accent-primary bg-accent-primary/10"
                              : "border-outline-variant bg-surface-low hover:border-outline"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {meta && (
                              <ItemIcon
                                src={meta.iconPath}
                                alt={meta.nameJa}
                                kind="effect"
                                color={getEffectIconColor(meta.type)}
                                size="sm"
                                className="h-6 w-6"
                              />
                            )}
                            <div className="min-w-0">
                              <div
                                className={`truncate text-[13px] font-bold ${getEffectTextClass(meta?.type)}`}
                              >
                                {meta?.nameJa ?? entry.effectId}
                              </div>
                              <div className="font-mono-num text-[11px] text-text-secondary">
                                Lv.{Number(entry.amplifier)} ·{" "}
                                {formatDurationDisplay(entry.durationSec)}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveEffect(entry.uid);
                            }}
                            aria-label="エフェクトを削除"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors duration-120 hover:bg-status-error/15 hover:text-status-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-[13px] text-text-secondary">まだエフェクトがありません。</p>
              )}
            </section>
          )}

          {/* 生成結果 */}
          <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-[18px] font-bold text-text-primary">
                生成されたコマンド
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-accent-primary/50 bg-accent-primary/10 px-3 py-1.5 text-[12px] font-bold text-accent-primary transition-colors duration-120 hover:bg-accent-primary hover:text-accent-primary-fg"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>コピー完了</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>コピー</span>
                  </>
                )}
              </button>
            </div>

            <code className="max-h-55 overflow-y-auto pr-1 block break-all rounded-md border border-outline-variant bg-canvas p-4 font-mono-num text-[13px] leading-6 text-accent-primary">
              {generatedCommand}
            </code>
          </section>
        </div>
      </div>
    </div>
  );
}
