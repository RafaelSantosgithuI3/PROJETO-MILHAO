import React from "react";
import { useCurrentFrame } from "remotion";
import { OUTLINE, outlineProps, shade } from "./style";

export type AstronautExpression = "normal" | "scared" | "sad";

export type AstronautProps = {
  suitColor: string;
  expression: AstronautExpression;
  isTalking?: boolean;
  isWalking?: boolean;
  hasHelmet?: boolean;
  facing?: "left" | "right";
  /** Altura em px do personagem (largura proporcional). Padrão: 300 */
  size?: number;
  style?: React.CSSProperties;
};

const SKIN = "#f6c8a0";
const HAIR = "#3b2a20";
const MOUTH = "#6b1e1e";
const GLOVE = "#eceff1";
const BOOT = "#4a4f57";
const COLLAR = "#b0bec5";

// ---------- Rosto ----------

const Eyebrows: React.FC<{ expression: AstronautExpression }> = ({
  expression,
}) => {
  const paths: Record<AstronautExpression, [string, string]> = {
    // levemente arqueadas
    normal: ["M76 64 Q86 59 96 64", "M104 64 Q114 59 124 64"],
    // bem levantadas e arqueadas (susto)
    scared: ["M75 59 Q85 48 95 55", "M105 55 Q115 48 125 59"],
    // pontas internas levantadas (tristeza)
    sad: ["M77 68 L95 60", "M105 60 L123 68"],
  };
  const [left, right] = paths[expression];
  return (
    <g fill="none" {...outlineProps} strokeWidth={4.5}>
      <path d={left} />
      <path d={right} />
    </g>
  );
};

const Mouth: React.FC<{ expression: AstronautExpression; open: boolean }> = ({
  expression,
  open,
}) => {
  if (expression === "scared") {
    return (
      <ellipse
        cx={100}
        cy={open ? 108 : 106}
        rx={open ? 8 : 5}
        ry={open ? 11 : 6}
        fill={MOUTH}
        {...outlineProps}
        strokeWidth={3.5}
      />
    );
  }
  if (expression === "sad") {
    return open ? (
      <ellipse
        cx={100}
        cy={107}
        rx={8}
        ry={6}
        fill={MOUTH}
        {...outlineProps}
        strokeWidth={3.5}
      />
    ) : (
      <path d="M89 109 Q100 100 111 109" fill="none" {...outlineProps} />
    );
  }
  return open ? (
    <path
      d="M87 100 Q100 102 113 100 Q111 117 100 117 Q89 117 87 100 Z"
      fill={MOUTH}
      {...outlineProps}
      strokeWidth={3.5}
    />
  ) : (
    <path d="M89 102 Q100 111 111 102" fill="none" {...outlineProps} />
  );
};

const SweatDrop: React.FC<{ frame: number }> = ({ frame }) => {
  const cycle = 36;
  const t = (frame % cycle) / cycle;
  const y = 58 + t * 40;
  const opacity = t < 0.75 ? Math.min(1, t / 0.1) : (1 - t) / 0.25;
  const scale = 0.7 + Math.min(t / 0.2, 1) * 0.3;
  return (
    <g transform={`translate(141 ${y}) scale(${scale})`} opacity={opacity}>
      <path
        d="M0 -11 C 4 -4 8 1 8 5 A 8 8 0 0 1 -8 5 C -8 1 -4 -4 0 -11 Z"
        fill="#4fc3f7"
        stroke={OUTLINE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <ellipse cx={-3} cy={4} rx={2} ry={3} fill="#ffffff" opacity={0.85} />
    </g>
  );
};

// ---------- Personagem ----------

export const Astronaut: React.FC<AstronautProps> = ({
  suitColor,
  expression,
  isTalking = false,
  isWalking = false,
  hasHelmet = false,
  facing = "right",
  size = 300,
  style,
}) => {
  const frame = useCurrentFrame();

  // Caminhada: pulinho clássico + leve inclinação
  const phase = frame * 0.35;
  const bounce = isWalking ? Math.abs(Math.sin(phase)) * -12 : 0;
  const tilt = isWalking ? Math.sin(phase) * 4 : 0;
  // pernas abertas no contato (ponto baixo), juntas no ponto alto
  const swing = isWalking ? Math.cos(phase) * 20 : 0;

  // Fala: alterna boca a cada 4 frames
  const mouthOpen = isTalking && Math.floor(frame / 4) % 2 === 0;

  const suitDark = shade(suitColor, -0.3);
  const suitLight = shade(suitColor, 0.25);

  const width = (size * 200) / 300;
  const facingTransform = facing === "left" ? "scaleX(-1)" : "";

  return (
    <div
      style={{
        width,
        height: size,
        ...style,
        transform: `${style?.transform ?? ""} ${facingTransform}`.trim(),
      }}
    >
      <svg
        viewBox="0 0 200 300"
        width={width}
        height={size}
        style={{ overflow: "visible" }}
      >
        <g transform={`translate(0 ${bounce}) rotate(${tilt} 100 292)`}>
          {/* Mochila (atrás do corpo) */}
          <rect
            x={48}
            y={128}
            width={104}
            height={86}
            rx={14}
            fill="#cfd8dc"
            {...outlineProps}
          />

          {/* Pernas */}
          <g transform={`rotate(${swing} 86 212)`}>
            <rect
              x={73}
              y={204}
              width={26}
              height={62}
              rx={10}
              fill={suitDark}
              {...outlineProps}
            />
            <rect
              x={66}
              y={258}
              width={38}
              height={24}
              rx={10}
              fill={BOOT}
              {...outlineProps}
            />
          </g>
          <g transform={`rotate(${-swing} 114 212)`}>
            <rect
              x={101}
              y={204}
              width={26}
              height={62}
              rx={10}
              fill={suitDark}
              {...outlineProps}
            />
            <rect
              x={96}
              y={258}
              width={38}
              height={24}
              rx={10}
              fill={BOOT}
              {...outlineProps}
            />
          </g>

          {/* Tronco */}
          <rect
            x={60}
            y={120}
            width={80}
            height={98}
            rx={26}
            fill={suitColor}
            {...outlineProps}
          />
          {/* Painel do peito */}
          <rect
            x={78}
            y={146}
            width={44}
            height={28}
            rx={6}
            fill="#eceff1"
            {...outlineProps}
            strokeWidth={3.5}
          />
          <circle cx={89} cy={160} r={4} fill="#ff5252" />
          <circle cx={100} cy={160} r={4} fill="#ffd740" />
          <circle cx={111} cy={160} r={4} fill="#69f0ae" />
          {/* Cinto */}
          <rect
            x={62}
            y={192}
            width={76}
            height={12}
            rx={4}
            fill={suitDark}
            {...outlineProps}
            strokeWidth={3.5}
          />
          <rect
            x={93}
            y={190}
            width={14}
            height={16}
            rx={3}
            fill="#ffd740"
            {...outlineProps}
            strokeWidth={3}
          />

          {/* Braços */}
          <g transform={`rotate(${-swing * 0.8} 58 136)`}>
            <rect
              x={44}
              y={128}
              width={24}
              height={68}
              rx={12}
              fill={suitColor}
              {...outlineProps}
            />
            <rect
              x={46}
              y={150}
              width={20}
              height={7}
              fill={suitLight}
              opacity={0.9}
            />
            <circle cx={56} cy={201} r={12} fill={GLOVE} {...outlineProps} />
          </g>
          <g transform={`rotate(${swing * 0.8} 142 136)`}>
            <rect
              x={132}
              y={128}
              width={24}
              height={68}
              rx={12}
              fill={suitColor}
              {...outlineProps}
            />
            <rect
              x={134}
              y={150}
              width={20}
              height={7}
              fill={suitLight}
              opacity={0.9}
            />
            <circle cx={144} cy={201} r={12} fill={GLOVE} {...outlineProps} />
          </g>

          {/* Gola (sem capacete) */}
          {!hasHelmet && (
            <ellipse
              cx={100}
              cy={124}
              rx={30}
              ry={9}
              fill={COLLAR}
              {...outlineProps}
            />
          )}

          {/* Cabeça */}
          <ellipse cx={60} cy={82} rx={7} ry={10} fill={SKIN} {...outlineProps} />
          <ellipse cx={140} cy={82} rx={7} ry={10} fill={SKIN} {...outlineProps} />
          <ellipse cx={100} cy={76} rx={40} ry={46} fill={SKIN} {...outlineProps} />
          {/* Cabelo */}
          <path
            d="M61 64 C 60 34, 80 28, 100 28 C 120 28, 140 34, 139 64 C 128 50, 112 46, 100 50 C 88 46, 72 50, 61 64 Z"
            fill={HAIR}
            {...outlineProps}
          />

          {/* Bochechas */}
          <ellipse cx={75} cy={96} rx={7} ry={4} fill="#ff8a80" opacity={0.45} />
          <ellipse cx={125} cy={96} rx={7} ry={4} fill="#ff8a80" opacity={0.45} />

          {/* Olhos de pontinho */}
          <circle
            cx={86}
            cy={80}
            r={expression === "scared" ? 6 : 5}
            fill={OUTLINE}
          />
          <circle
            cx={114}
            cy={80}
            r={expression === "scared" ? 6 : 5}
            fill={OUTLINE}
          />

          <Eyebrows expression={expression} />
          <Mouth expression={expression} open={mouthOpen} />

          {expression === "scared" && <SweatDrop frame={frame} />}

          {/* Capacete */}
          {hasHelmet && (
            <g>
              <circle
                cx={100}
                cy={80}
                r={62}
                fill="#bfe6ff"
                fillOpacity={0.28}
                {...outlineProps}
              />
              <path
                d="M60 62 A 44 44 0 0 1 94 34"
                fill="none"
                stroke="#ffffff"
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.85}
              />
              <circle cx={57} cy={78} r={3.5} fill="#ffffff" opacity={0.85} />
              <ellipse
                cx={100}
                cy={136}
                rx={44}
                ry={12}
                fill={COLLAR}
                {...outlineProps}
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
