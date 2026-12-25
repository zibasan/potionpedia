import { useState } from "react";
import { FlaskConical, Package, Sparkles } from "lucide-react";

interface ItemIconProps {
  src: string;
  alt: string;
  kind: "potion" | "ingredient" | "effect";
  color?: string;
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

export function ItemIcon({
  src,
  alt,
  kind,
  color = "#6BD8CB",
  size = "md",
  className = "",
}: ItemIconProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border border-outline-variant bg-surface-low overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
      title={alt}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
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
