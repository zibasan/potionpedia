import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Terminal, X } from "lucide-react";
import type { Potion, PotionForm, PotionTier } from "../data/types";

interface PotionCommandModalProps {
  potion: Potion;
  isOpen: boolean;
  onClose: () => void;
}

const FORM_ITEM_IDS: Record<PotionForm, string> = {
  normal: "minecraft:potion",
  splash: "minecraft:splash_potion",
  lingering: "minecraft:lingering_potion",
};

const FORM_LABELS: Record<PotionForm, string> = {
  normal: "通常",
  splash: "スプラッシュ",
  lingering: "残留",
};

const TIER_LABELS: Record<PotionTier, string> = {
  base: "基本",
  extended: "延長",
  enhanced: "強化",
};

function getMinecraftPotionContentId(potionId: string, tier: PotionTier): string {
  if (tier === "extended") return `minecraft:long_${potionId}`;
  if (tier === "enhanced") return `minecraft:strong_${potionId}`;
  return `minecraft:${potionId}`;
}

export function PotionCommandModal({ potion, isOpen, onClose }: PotionCommandModalProps) {
  const [tab, setTab] = useState<"give" | "effect">("give");
  const [form, setForm] = useState<PotionForm>("normal");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // クリップボードAPIが使えない環境は無視
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-ledger-enter flex max-h-[85vh] w-full max-w-170 flex-col rounded-lg border border-outline-variant bg-surface-lowest"
        onClick={(e) => e.stopPropagation()}
      >
        {/* モーダルヘッダー */}
        <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-accent-primary" />
            <h2
              id="command-modal-title"
              className="font-heading text-[18px] font-bold text-text-primary"
            >
              {potion.nameJa} のコマンド
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors duration-120 hover:bg-surface-high hover:text-text-primary"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* タブ切替 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-5 py-3">
          <div className="inline-flex rounded-md border border-outline-variant bg-surface-low p-0.5">
            <button
              type="button"
              onClick={() => setTab("give")}
              className={`rounded-sm px-3 py-1.5 text-[13px] font-bold transition-colors duration-120 ${
                tab === "give"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              /give（ポーション取得）
            </button>
            <button
              type="button"
              onClick={() => setTab("effect")}
              disabled={potion.effectId.length === 0}
              className={`rounded-sm px-3 py-1.5 text-[13px] font-bold transition-colors duration-120 disabled:cursor-not-allowed disabled:opacity-40 ${
                tab === "effect"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              /effect（効果付与）
            </button>
          </div>

          {tab === "give" && (
            <div className="inline-flex rounded-md border border-outline-variant bg-surface-low p-0.5">
              {(["normal", "splash", "lingering"] as PotionForm[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setForm(f)}
                  className={`rounded-sm px-2.5 py-1 text-[12px] font-bold transition-colors duration-120 ${
                    form === f
                      ? "bg-accent-secondary text-accent-secondary-fg"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {FORM_LABELS[f]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* コンテンツ */}
        <div className="flex flex-col gap-3 overflow-y-auto p-5">
          {tab === "give" ? (
            potion.command ? (
              (() => {
                const key = "give-custom";
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={key}
                    className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-low p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-text-primary">入手コマンド</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(key, potion.command!)}
                        className="inline-flex items-center gap-1 rounded-[5px] border border-outline-variant bg-surface-mid px-2.5 py-1 text-[12px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary hover:text-accent-primary"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-accent-primary" />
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
                    <code className="block overflow-x-auto rounded-sm border border-outline-variant/60 bg-canvas px-3 py-2 font-mono-num text-[12px] text-accent-primary">
                      {`/give @s ${FORM_ITEM_IDS[form]}[potion_contents=${potion.command}]`}
                    </code>
                  </div>
                );
              })()
            ) : potion.variants.length === 0 ? (
              <p className="py-4 text-center text-[14px] text-text-secondary">
                バリエーションはありません
              </p>
            ) : (
              potion.variants.map((variant) => {
                const contentId = getMinecraftPotionContentId(potion.id, variant.tier);
                const cmd = `/give @s ${FORM_ITEM_IDS[form]}[potion_contents={potion:"${contentId}"}]`;
                const key = `give-${form}-${variant.tier}`;
                const isCopied = copiedKey === key;

                return (
                  <div
                    key={key}
                    className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-low p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[13px] font-bold text-text-primary">
                        <span>{TIER_LABELS[variant.tier]}</span>
                        <span className="font-mono-num text-[12px] text-text-secondary">
                          {variant.levelLabel} · {variant.durationLabel[form]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(key, cmd)}
                        className="inline-flex items-center gap-1 rounded-[5px] border border-outline-variant bg-surface-mid px-2.5 py-1 text-[12px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary hover:text-accent-primary"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-accent-primary" />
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
                    <code className="block overflow-x-auto rounded-sm border border-outline-variant/60 bg-canvas px-3 py-2 font-mono-num text-[12px] text-accent-primary">
                      {cmd}
                    </code>
                  </div>
                );
              })
            )
          ) : (
            potion.variants.flatMap((variant) =>
              potion.effectId.map((effectId) => {
                const duration = variant.durationSec.normal;
                const effectLevel = variant.effectLevels?.[effectId] ?? variant.level;
                const amp = Math.max(0, effectLevel - 1);
                const durationArg = duration === 0 ? "1" : String(duration ?? 30);
                const cmd = `/effect give @s ${effectId} ${durationArg} ${amp}`;
                const key = `effect-${variant.tier}-${effectId}`;
                const isCopied = copiedKey === key;

                return (
                  <div
                    key={key}
                    className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-low p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[13px] font-bold text-text-primary">
                        <span>{TIER_LABELS[variant.tier]}</span>
                        <span className="font-mono-num text-[12px] text-accent-secondary">
                          {effectId}
                        </span>
                        <span className="font-mono-num text-[12px] text-text-secondary">
                          {variant.levelLabel} · {variant.durationLabel.normal}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(key, cmd)}
                        className="inline-flex items-center gap-1 rounded-[5px] border border-outline-variant bg-surface-mid px-2.5 py-1 text-[12px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary hover:text-accent-primary"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-accent-primary" />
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
                    <code className="block overflow-x-auto rounded-sm border border-outline-variant/60 bg-canvas px-3 py-2 font-mono-num text-[12px] text-accent-primary">
                      {cmd}
                    </code>
                  </div>
                );
              }),
            )
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
