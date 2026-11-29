import { useId } from "react";

// Tokens compartilhados do estilo Flat Vector / OverSimplified
export const OUTLINE = "#1a1a1a";
export const STROKE_WIDTH = 4;

export const outlineProps = {
  stroke: OUTLINE,
  strokeWidth: STROKE_WIDTH,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

/**
 * Escurece (amount < 0) ou clareia (amount > 0) uma cor hex.
 * Cores que não forem hex (#rgb / #rrggbb) são devolvidas sem alteração.
 */
export const shade = (color: string, amount: number): string => {
  let hex = color.trim().replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    return color;
  }
  const num = parseInt(hex, 16);
  const adjust = (channel: number) => {
    const v =
      amount < 0 ? channel * (1 + amount) : channel + (255 - channel) * amount;
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  const r = adjust((num >> 16) & 255);
  const g = adjust((num >> 8) & 255);
  const b = adjust(num & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

/** ID único e seguro para usar em url(#id) de clipPath / gradientes. */
export const useSvgId = (prefix: string): string => {
  const id = useId();
  return `${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
};
