import { useEffect, useMemo, useRef, useState } from "react";
import { Focus, Network, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getAllIngredients, getAllPotions, getAllRecipes } from "../data/queries";
import type { BrewingRecipe, Ingredient, Potion } from "../data/types";
import { ItemIcon } from "./ItemIcon";

export type BrewingTreeMode = "all" | "focus";

interface BrewingTreeProps {
  focusPotionId?: string;
  defaultMode?: BrewingTreeMode;
  canvasHeightClass?: string;
}

interface PositionedNode {
  potion: Potion;
  x: number;
  y: number;
  depth: number;
}

interface PositionedEdge {
  recipe: BrewingRecipe;
  ingredient: Ingredient;
  from: PositionedNode;
  to: PositionedNode;
  midX: number;
  midY: number;
}

const NODE_WIDTH = 180;
const NODE_HEIGHT = 56;
const COL_GAP = 240;
const ROW_GAP = 40;
const PADDING_X = 48;
const PADDING_Y = 48;

export function BrewingTree({
  focusPotionId,
  defaultMode,
  canvasHeightClass = "h-140",
}: BrewingTreeProps) {
  const initialMode: BrewingTreeMode = defaultMode ?? (focusPotionId ? "focus" : "all");
  const [mode, setMode] = useState<BrewingTreeMode>(initialMode);
  const [zoom, setZoom] = useState(0.75);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  zoomRef.current = zoom;
  panRef.current = pan;
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const effectiveMode: BrewingTreeMode = focusPotionId ? mode : "all";

  const { nodes, edges, width, height } = useMemo(() => {
    const potions = getAllPotions();
    const ingredients = getAllIngredients();
    const recipes = getAllRecipes();

    const potionMap = new Map(potions.map((p) => [p.id, p]));
    const ingredientMap = new Map(ingredients.map((i) => [i.id, i]));

    // 各ポーションの深さ（water を 0 として最長パス基準で算出）
    const depthMap = new Map<string, number>();
    const hasRecipeRef = new Set<string>();
    for (const r of recipes) {
      hasRecipeRef.add(r.inputPotionId);
      hasRecipeRef.add(r.outputPotionId);
    }

    if (potionMap.has("water")) {
      depthMap.set("water", 0);
    }

    // DAG なので最大ノード数回だけ緩和して最長深さを求める
    for (let i = 0; i < potions.length; i++) {
      let changed = false;
      for (const r of recipes) {
        const inDepth = depthMap.get(r.inputPotionId);
        if (inDepth === undefined) continue;
        const nextDepth = inDepth + 1;
        const cur = depthMap.get(r.outputPotionId);
        if (cur === undefined || nextDepth > cur) {
          depthMap.set(r.outputPotionId, nextDepth);
          changed = true;
        }
      }
      if (!changed) break;
    }

    // レシピに登場しない孤立ポーション（醸造不可など）を別グループにする
    const columns = new Map<number, Potion[]>();
    const standalone: Potion[] = [];

    for (const p of potions) {
      const d = depthMap.get(p.id);
      if (d !== undefined) {
        const arr = columns.get(d) ?? [];
        arr.push(p);
        columns.set(d, arr);
      } else {
        standalone.push(p);
      }
    }

    const sortedDepths = [...columns.keys()].sort((a, b) => a - b);
    let maxColHeight = 0;
    for (const d of sortedDepths) {
      const count = columns.get(d)?.length ?? 0;
      const h = count * NODE_HEIGHT + Math.max(0, count - 1) * ROW_GAP;
      if (h > maxColHeight) maxColHeight = h;
    }

    const positionedNodes: PositionedNode[] = [];
    const nodeMap = new Map<string, PositionedNode>();

    for (const d of sortedDepths) {
      const list = columns.get(d) ?? [];
      const colHeight = list.length * NODE_HEIGHT + Math.max(0, list.length - 1) * ROW_GAP;
      const startY = PADDING_Y + Math.max(0, (maxColHeight - colHeight) / 2);
      const x = PADDING_X + d * (NODE_WIDTH + COL_GAP);

      list.forEach((potion, idx) => {
        const node: PositionedNode = {
          potion,
          x,
          y: startY + idx * (NODE_HEIGHT + ROW_GAP),
          depth: d,
        };
        positionedNodes.push(node);
        nodeMap.set(potion.id, node);
      });
    }

    // 孤立ポーションは最下段に横並び配置
    let standaloneTop = PADDING_Y + maxColHeight;
    if (standalone.length > 0) {
      standaloneTop += 52;
      standalone.forEach((potion, idx) => {
        const node: PositionedNode = {
          potion,
          x: PADDING_X + idx * (NODE_WIDTH + 24),
          y: standaloneTop,
          depth: -1,
        };
        positionedNodes.push(node);
        nodeMap.set(potion.id, node);
      });
    }

    const positionedEdges: PositionedEdge[] = [];
    for (const recipe of recipes) {
      const from = nodeMap.get(recipe.inputPotionId);
      const to = nodeMap.get(recipe.outputPotionId);
      const ingredient = ingredientMap.get(recipe.ingredientId);
      if (!from || !to || !ingredient) continue;

      const x1 = from.x + NODE_WIDTH;
      const y1 = from.y + NODE_HEIGHT / 2;
      const x2 = to.x;
      const y2 = to.y + NODE_HEIGHT / 2;

      positionedEdges.push({
        recipe,
        ingredient,
        from,
        to,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2,
      });
    }

    const maxX = Math.max(...positionedNodes.map((n) => n.x + NODE_WIDTH), NODE_WIDTH);
    const maxY = Math.max(...positionedNodes.map((n) => n.y + NODE_HEIGHT), NODE_HEIGHT);

    return {
      nodes: positionedNodes,
      edges: positionedEdges,
      width: maxX + PADDING_X,
      height: maxY + PADDING_Y,
    };
  }, []);

  // フォーカスモード時の関連ノード・エッジ集合を計算
  const { activePotionIds, activeRecipeIds } = useMemo(() => {
    const pIds = new Set<string>();
    const rIds = new Set<string>();
    if (!focusPotionId || effectiveMode !== "focus") {
      return { activePotionIds: pIds, activeRecipeIds: rIds };
    }

    const recipes = getAllRecipes();
    pIds.add(focusPotionId);

    // 祖先（醸造元）を再帰的にたどる
    const upQueue = [focusPotionId];
    const upVisited = new Set<string>([focusPotionId]);
    while (upQueue.length > 0) {
      const cur = upQueue.shift()!;
      for (const r of recipes) {
        if (r.outputPotionId === cur) {
          rIds.add(r.id);
          pIds.add(r.inputPotionId);
          if (!upVisited.has(r.inputPotionId)) {
            upVisited.add(r.inputPotionId);
            upQueue.push(r.inputPotionId);
          }
        }
      }
    }

    // 子孫（派生先）を再帰的にたどる
    const downQueue = [focusPotionId];
    const downVisited = new Set<string>([focusPotionId]);
    while (downQueue.length > 0) {
      const cur = downQueue.shift()!;
      for (const r of recipes) {
        if (r.inputPotionId === cur) {
          rIds.add(r.id);
          pIds.add(r.outputPotionId);
          if (!downVisited.has(r.outputPotionId)) {
            downVisited.add(r.outputPotionId);
            downQueue.push(r.outputPotionId);
          }
        }
      }
    }

    return { activePotionIds: pIds, activeRecipeIds: rIds };
  }, [focusPotionId, effectiveMode]);

  const handleZoomOut = () => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))));
  const handleZoomIn = () => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))));
  const handleZoomReset = () => {
    setZoom(0.75);
    setPan({ x: 0, y: 0 });
  };

  // フォーカスモード時、対象の醸造経路が表示領域に収まる初期位置・倍率へ調整
  useEffect(() => {
    if (!focusPotionId || effectiveMode !== "focus") return;
    const el = containerRef.current;
    if (!el) return;

    const targetNodes = nodes.filter((n) => activePotionIds.has(n.potion.id));
    if (targetNodes.length === 0) return;

    const minX = Math.min(...targetNodes.map((n) => n.x));
    const minY = Math.min(...targetNodes.map((n) => n.y));
    const maxX = Math.max(...targetNodes.map((n) => n.x + NODE_WIDTH));
    const maxY = Math.max(...targetNodes.map((n) => n.y + NODE_HEIGHT));

    const padding = 48;
    const boxW = maxX - minX + padding * 2;
    const boxH = maxY - minY + padding * 2;
    const viewW = el.clientWidth;
    const viewH = el.clientHeight;
    if (viewW === 0 || viewH === 0) return;

    const fitZoom = Math.min(
      1.2,
      Math.max(0.5, Number(Math.min(viewW / boxW, viewH / boxH).toFixed(2))),
    );
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(fitZoom);
    setPan({
      x: viewW / 2 - centerX * fitZoom,
      y: viewH / 2 - centerY * fitZoom,
    });
  }, [focusPotionId, effectiveMode, nodes, activePotionIds]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const prevZoom = zoomRef.current;
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      const nextZoom = Math.min(1.5, Math.max(0.5, Number((prevZoom + delta).toFixed(2))));
      if (nextZoom === prevZoom) return;

      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const prevPan = panRef.current;
      const ratio = nextZoom / prevZoom;

      setPan({
        x: cursorX - (cursorX - prevPan.x) * ratio,
        y: cursorY - (cursorY - prevPan.y) * ratio,
      });
      setZoom(nextZoom);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const toggleFocus = (potionId: string) => {
    if (effectiveMode === "focus" && focusPotionId === potionId) {
      setMode("all");
      navigate("/tree");
    } else {
      setMode("focus");
      navigate(`/tree?focus=${potionId}`);
    }
  };

  const handlePotionPointerDown = (e: React.PointerEvent<HTMLAnchorElement>, potionId: string) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    longPressedRef.current = false;
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      toggleFocus(potionId);
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      clearLongPress();
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (drag.moved) {
      setPan({ x: drag.originX + dx, y: drag.originY + dy });
    }
  };

  const handlePointerUp = () => {
    clearLongPress();
    setIsDragging(false);
    // ドラッグ直後の誤クリック遷移を防ぐため、次ティックでクリア
    window.setTimeout(() => {
      dragRef.current = null;
      longPressedRef.current = false;
    }, 0);
  };

  const handleLinkClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* ツールバー */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {focusPotionId ? (
          <div
            className="inline-flex rounded-md border border-outline-variant bg-surface-low p-0.5"
            role="group"
            aria-label="醸造ツリーの表示モード"
          >
            <button
              type="button"
              onClick={() => setMode("focus")}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[12px] font-bold transition-colors duration-120 ${
                effectiveMode === "focus"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Focus className="h-3.5 w-3.5" />
              <span>選択中のポーション</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("all")}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[12px] font-bold transition-colors duration-120 ${
                effectiveMode === "all"
                  ? "bg-accent-primary text-accent-primary-fg"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>全ポーション表示</span>
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-text-secondary">
            <Network className="h-3.5 w-3.5 text-accent-primary" />
            全ポーション表示
          </span>
        )}

        {/* ズーム操作 */}
        <div className="flex items-center gap-1 rounded-md border border-outline-variant bg-surface-low p-0.5">
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="縮小"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-text-secondary transition-colors duration-120 hover:bg-surface-mid hover:text-text-primary"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-11 text-center font-mono-num text-[12px] font-semibold text-text-primary">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="拡大"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-text-secondary transition-colors duration-120 hover:bg-surface-mid hover:text-text-primary"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomReset}
            aria-label="倍率リセット"
            title="倍率をリセット"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-text-secondary transition-colors duration-120 hover:bg-surface-mid hover:text-text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ツリー本体（ドラッグ移動・拡大縮小対応） */}
      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-lg border border-outline-variant bg-canvas select-none touch-none ${canvasHeightClass} ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClickCapture={handleLinkClickCapture}
      >
        <div
          className="relative origin-top-left"
          style={{
            width,
            height,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* 接続線・矢印レイヤー */}
          <svg
            width={width}
            height={height}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="brew-arrow-default"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#879391" />
              </marker>
              <marker
                id="brew-arrow-active"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#6BD8CB" />
              </marker>
              <marker
                id="brew-arrow-corrupt"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#FFB59D" />
              </marker>
            </defs>

            {edges.map((edge) => {
              const x1 = edge.from.x + NODE_WIDTH;
              const y1 = edge.from.y + NODE_HEIGHT / 2;
              const x2 = edge.to.x;
              const y2 = edge.to.y + NODE_HEIGHT / 2;
              const dx = Math.max(48, (x2 - x1) * 0.5);
              const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

              const isHighlighted = effectiveMode === "all" || activeRecipeIds.has(edge.recipe.id);
              const isCorrupt = edge.recipe.kind === "corrupt";
              const stroke = !isHighlighted
                ? "#3D4947"
                : isCorrupt
                  ? "#FFB59D"
                  : effectiveMode === "focus"
                    ? "#6BD8CB"
                    : "#879391";
              const markerEnd = !isHighlighted
                ? "url(#brew-arrow-default)"
                : isCorrupt
                  ? "url(#brew-arrow-corrupt)"
                  : effectiveMode === "focus"
                    ? "url(#brew-arrow-active)"
                    : "url(#brew-arrow-default)";

              return (
                <path
                  key={edge.recipe.id}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isHighlighted && effectiveMode === "focus" ? 2.5 : 1.5}
                  strokeOpacity={isHighlighted ? 1 : 0.25}
                  markerEnd={markerEnd}
                />
              );
            })}
          </svg>

          {/* 材料ラベルノード（エッジ中央） */}
          {edges.map((edge) => {
            const isHighlighted = effectiveMode === "all" || activeRecipeIds.has(edge.recipe.id);
            return (
              <Link
                key={`ing-${edge.recipe.id}`}
                to={`/ingredients/${edge.ingredient.id}`}
                title={`${edge.from.potion.nameJa} + ${edge.ingredient.nameJa} → ${edge.to.potion.nameJa}`}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] font-bold transition-all duration-120 ${
                  isHighlighted
                    ? "border-accent-secondary/60 bg-surface-lowest text-accent-secondary hover:border-accent-secondary"
                    : "border-outline-variant/40 bg-surface-lowest/80 text-text-secondary opacity-25 grayscale hover:opacity-80 hover:grayscale-0"
                }`}
                style={{ left: edge.midX, top: edge.midY }}
              >
                <ItemIcon
                  src={edge.ingredient.iconPath}
                  alt={edge.ingredient.nameJa}
                  kind="ingredient"
                  size="sm"
                  className="h-5 w-5 border-0 bg-transparent"
                />
                <span className="max-w-22 truncate">{edge.ingredient.nameJa}</span>
              </Link>
            );
          })}

          {/* ポーションノード */}
          {nodes.map((node) => {
            const isFocused = focusPotionId === node.potion.id;
            const isHighlighted = effectiveMode === "all" || activePotionIds.has(node.potion.id);

            return (
              <Link
                key={node.potion.id}
                to={`/potions/${node.potion.id}`}
                onPointerDown={(e) => handlePotionPointerDown(e, node.potion.id)}
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => {
                  if (longPressedRef.current) {
                    e.preventDefault();
                    return;
                  }
                  if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    toggleFocus(node.potion.id);
                  }
                }}
                className={`absolute flex select-none [-webkit-touch-callout:none] items-center gap-2.5 rounded-lg border px-2.5 py-1.5 transition-all duration-120 ${
                  isFocused
                    ? "border-accent-primary bg-accent-primary/15 ring-2 ring-accent-primary/50"
                    : isHighlighted
                      ? "border-outline-variant bg-surface-lowest hover:border-accent-primary/80 hover:bg-surface-low"
                      : "border-outline-variant/40 bg-surface-lowest/70 opacity-25 grayscale hover:opacity-80 hover:grayscale-0"
                }`}
                style={{
                  left: node.x,
                  top: node.y,
                  width: NODE_WIDTH,
                  height: NODE_HEIGHT,
                }}
              >
                <ItemIcon
                  src={node.potion.iconPath}
                  alt={node.potion.nameJa}
                  kind="potion"
                  color={node.potion.color}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`truncate text-[12px] font-bold leading-4 ${
                      isFocused ? "text-accent-primary" : "text-text-primary"
                    }`}
                  >
                    {node.potion.nameJa}
                  </div>
                  <div className="truncate font-mono-num text-[10px] text-text-secondary">
                    {node.potion.nameEn}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 凡例 */}
      <div className="flex flex-wrap items-center gap-4 text-[12px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-accent-primary" />
          選択中・関連経路
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-accent-secondary" />
          反転変化（発酵したクモの目） / 材料
        </span>
        <span className="text-[11px]">※ノードをクリックすると詳細画面へ移動します</span>
      </div>
    </div>
  );
}
