import { useState } from "react";
import { FlaskConical, Package, Sparkles } from "lucide-react";

interface ItemIconProps {
  src: string;
  alt: string;
  kind: "potion" | "ingredient" | "effect";
  color?: string;
  form?: "normal" | "splash" | "lingering";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 rounded-[6px]",
  md: "h-10 w-10 rounded-[6px]",
  lg: "h-14 w-14 rounded-[8px]",
};

const ICON_SIZES = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

const POTION_BOTTLE_SRCS = {
  normal: "/images/potions/potion.png",
  splash: "/images/potions/splash_potion.png",
  lingering: "/images/potions/lingering_potion.png",
} as const;
const POTION_OVERLAY_SRC = "/images/potions/potion_overlay.png";

export function ItemIcon({
  src,
  alt,
  kind,
  color = "#6BD8CB",
  form = "normal",
  size = "md",
  className = "",
}: ItemIconProps) {
  const [failed, setFailed] = useState(false);
  const bottleSrc = POTION_BOTTLE_SRCS[form];

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border border-outline-variant bg-surface-low overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
      title={alt}
    >
      {kind === "potion" && !failed ? (
        <div className="relative h-full w-full p-1">
          {/* 中身レイヤー：potion_overlay.png の形にクリップし、固有色 × グレースケール陰影で乗算合成 */}
          <div
            className="relative h-full w-full overflow-hidden"
            style={{
              backgroundColor: color,
              maskImage: `url(${POTION_OVERLAY_SRC})`,
              WebkitMaskImage: `url(${POTION_OVERLAY_SRC})`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          >
            <img
              src={POTION_OVERLAY_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-full w-full object-contain mix-blend-multiply [image-rendering:pixelated]"
              onError={() => setFailed(true)}
            />
          </div>

          {/* ガラス瓶レイヤー：外枠を最前面に重ねる */}
          <img
            src={bottleSrc}
            alt={alt}
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain p-1 [image-rendering:pixelated]"
            onError={() => setFailed(true)}
          />
        </div>
      ) : !failed ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="h-full w-full object-contain p-1 [image-rendering:pixelated]"
          onError={() => setFailed(true)}
        />
      ) : kind === "potion" ? (
        <FlaskConical className={ICON_SIZES[size]} style={{ color }} strokeWidth={1.75} />
      ) : kind === "effect" ? (
        <Sparkles className={ICON_SIZES[size]} style={{ color }} strokeWidth={1.75} />
      ) : (
        <Package className={ICON_SIZES[size]} style={{ color: "#FFB59D" }} strokeWidth={1.75} />
      )}
    </div>
  );
}
