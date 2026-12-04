import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Palco interno das cenas: 1920x1080 (depois reduzido para caber em 1080 de largura)
export const STAGE_W = 1920;
export const STAGE_H = 1080;

export const CHAR_SIZE = 560;
export const NARRATOR_SUIT = "#f28c28";

/** Dra. Helena: traje roxo, cabelo nos ombros, cílios, sem capacete. */
export const HELENA = {
  suitColor: "#6D28D9",
  suitDetailColor: "#4C1D95",
  suitAccentColor: "#DDD6FE",
  hairStyle: "shoulder-length",
  hairColor: "#2D1B14",
  eyelashes: true,
  hasHelmet: false,
} as const;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Posição X animada de entrada/saída com interpolate(). */
export const moveX = (
  frame: number,
  [f0, f1]: [number, number],
  [x0, x1]: [number, number],
) =>
  interpolate(frame, [f0, f1], [x0, x1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

/** Zoom rápido (spring) que entra em `at` e opcionalmente sai em `release`. Retorna 0..1. */
export const punch = (
  frame: number,
  fps: number,
  at: number,
  release?: number,
) => {
  const inP = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });
  const outP =
    release === undefined
      ? 0
      : spring({ frame: frame - release, fps, config: { damping: 200 } });
  return Math.max(0, inP - outP);
};

/** Ponto do rosto de um astronauta posicionado com <Placed>. */
export const faceOf = (x: number, floorY: number, size = CHAR_SIZE) => ({
  x: x + size / 3,
  y: floorY - size + (size * 76) / 300,
});

/** Posiciona um elemento pelos pés (floorY = linha do chão). */
export const Placed: React.FC<{
  x: number;
  floorY: number;
  height: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, floorY, height, children, style }) => (
  <div style={{ position: "absolute", left: x, top: floorY - height, ...style }}>
    {children}
  </div>
);

/**
 * Câmera: aplica zoom (progress 0..1 * amount) focando um ponto e
 * puxando-o em direção ao centro do quadro. Também aceita pan e tremida.
 */
export const Camera: React.FC<{
  progress?: number;
  amount?: number;
  focusX?: number;
  focusY?: number;
  shakeX?: number;
  shakeY?: number;
  children: React.ReactNode;
}> = ({
  progress = 0,
  amount = 0,
  focusX = STAGE_W / 2,
  focusY = STAGE_H / 2,
  shakeX = 0,
  shakeY = 0,
  children,
}) => {
  const scale = 1 + amount * progress;
  const tx = (STAGE_W / 2 - focusX) * progress * 0.6 + shakeX;
  const ty = (STAGE_H / 2 - focusY) * progress * 0.6 + shakeY;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        transformOrigin: `${focusX}px ${focusY}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Selo chapado estilo OverSimplified que "pula" na tela com spring(). */
export const Badge: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  rotate?: number;
}> = ({
  text,
  at,
  x,
  y,
  color = "#ffffff",
  textColor = "#1a1a1a",
  fontSize = 56,
  rotate = -3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) {
    return null;
  }
  const s = spring({
    frame: frame - at,
    fps,
    config: { damping: 11, stiffness: 190 },
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${s}) rotate(${rotate}deg)`,
        transformOrigin: "left center",
        background: color,
        color: textColor,
        border: "6px solid #1a1a1a",
        borderRadius: 16,
        padding: "10px 28px",
        fontFamily: "'Arial Black', Arial, sans-serif",
        fontWeight: 900,
        fontSize,
        whiteSpace: "nowrap",
        boxShadow: "8px 8px 0 #1a1a1a",
      }}
    >
      {text}
    </div>
  );
};
