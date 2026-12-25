import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, HelpCircle, Network, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { BrewingFlow } from "../components/BrewingFlow";
import { BrewingTree } from "../components/BrewingTree";
import { getPotionById, getPrimaryBrewingPath } from "../data/queries";

export function BrewingTreePage() {
  const [searchParams] = useSearchParams();
  const focusParam = searchParams.get("focus") ?? undefined;
  const focusPotion = focusParam ? getPotionById(focusParam) : undefined;
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!isHelpOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsHelpOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHelpOpen]);

  const focusPath = focusPotion ? getPrimaryBrewingPath(focusPotion.id) : [];

  return (
    <div className="animate-ledger-enter flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Network className="h-6 w-6 text-accent-primary" />
            <h1 className="font-heading text-[28px] font-bold leading-8.5 text-text-primary">
              醸造ツリー
            </h1>
            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              aria-label="操作方法を表示"
              title="操作方法を表示"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant bg-surface-low text-text-secondary transition-colors duration-120 hover:border-accent-primary hover:text-accent-primary"
            >
              <HelpCircle className="h-4.5 w-4.5" />
            </button>
          </div>
          {focusPotion && (
            <p className="text-[14px] text-text-secondary">
              「{focusPotion.nameJa}」に関連する醸造経路を中心に表示中。
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {focusPotion && (
            <>
              <Link
                to={`/potions/${focusPotion.id}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 text-[13px] font-bold text-text-primary transition-colors duration-120 hover:border-accent-primary hover:text-accent-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{focusPotion.nameJa}の詳細へ戻る</span>
              </Link>
              <Link
                to="/tree"
                className="inline-flex items-center gap-1.5 rounded-md border border-accent-primary/50 bg-accent-primary/10 px-3 py-1.5 text-[13px] font-bold text-accent-primary transition-colors duration-120 hover:bg-accent-primary hover:text-accent-primary-fg"
              >
                <Network className="h-4 w-4" />
                <span>全ポーションを表示</span>
              </Link>
            </>
          )}
        </div>
      </div>

      <section className="rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6">
        <BrewingTree
          focusPotionId={focusPotion?.id}
          defaultMode={focusPotion ? "focus" : "all"}
          canvasHeightClass="h-[70vh] min-h-[460px]"
        />
      </section>

      {focusPotion && (
        <section className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-[20px] font-bold text-text-primary">
              {focusPotion.nameJa} の醸造経路
            </h2>
            <span className="font-mono-num text-[12px] text-text-secondary">
              工程時間: 20秒 / 工程
            </span>
          </div>
          <BrewingFlow steps={focusPath} />
        </section>
      )}

      {isHelpOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tree-help-title"
            onClick={() => setIsHelpOpen(false)}
          >
            <div
              className="animate-ledger-enter flex w-full max-w-115 flex-col rounded-lg border border-outline-variant bg-surface-lowest"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-5 py-4">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-accent-primary" />
                  <h2
                    id="tree-help-title"
                    className="font-heading text-[18px] font-bold text-text-primary"
                  >
                    醸造ツリーの操作方法
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(false)}
                  aria-label="閉じる"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors duration-120 hover:bg-surface-high hover:text-text-primary"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
              <ul className="flex flex-col gap-3 p-5 text-[14px] text-text-primary">
                <li className="flex flex-col gap-0.5">
                  <span className="font-bold text-accent-primary">ドラッグ</span>
                  <span className="text-[13px] text-text-secondary">
                    ツリー全体を自由に移動できます。
                  </span>
                </li>
                <li className="flex flex-col gap-0.5">
                  <span className="font-bold text-accent-primary">ホイール / 拡大・縮小ボタン</span>
                  <span className="text-[13px] text-text-secondary">
                    表示倍率を 50%〜150%
                    の範囲で調整できます。リセットボタンで初期位置と倍率に戻ります。
                  </span>
                </li>
                <li className="flex flex-col gap-0.5">
                  <span className="font-bold text-accent-primary">ノードをクリック</span>
                  <span className="text-[13px] text-text-secondary">
                    ポーションまたは材料の詳細画面へ移動します。
                  </span>
                </li>
                <li className="flex flex-col gap-0.5">
                  <span className="font-bold text-accent-primary">Ctrl+クリック / 長押し</span>
                  <span className="text-[13px] text-text-secondary">
                    そのポーションに関連する醸造経路をフォーカス表示します。フォーカス中のポーションを再度
                    Ctrl+クリック / 長押しすると解除されます。
                  </span>
                </li>
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
