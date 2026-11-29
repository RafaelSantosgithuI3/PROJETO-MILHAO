import React from "react";
import { useCurrentFrame } from "remotion";
import { OUTLINE, outlineProps } from "./style";

type BaseProps = {
  /** Altura em px. */
  size?: number;
  style?: React.CSSProperties;
};

// ---------- Rádio / Intercomunicador ----------

export const IntercomRadio: React.FC<
  BaseProps & {
    isBlinking?: boolean;
    /** Frames por estado do LED (menor = pisca mais rápido). Padrão: 8 */
    blinkInterval?: number;
    color?: string;
  }
> = ({
  isBlinking = false,
  blinkInterval = 8,
  color = "#5d6b7a",
  size = 200,
  style,
}) => {
  const frame = useCurrentFrame();
  const ledOn =
    isBlinking && Math.floor(frame / Math.max(1, blinkInterval)) % 2 === 0;
  const width = (size * 160) / 200;

  return (
    <svg
      viewBox="0 0 160 200"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {/* Antena */}
      <line x1={118} y1={44} x2={132} y2={10} {...outlineProps} strokeWidth={6} />
      <circle cx={132} cy={10} r={7} fill="#ff5252" {...outlineProps} strokeWidth={3.5} />

      {/* Corpo */}
      <rect x={20} y={40} width={120} height={150} rx={18} fill={color} {...outlineProps} />

      {/* Grade do alto-falante */}
      <rect x={38} y={60} width={84} height={60} rx={10} fill="#2f3842" {...outlineProps} />
      {[72, 84, 96, 108].map((y) => (
        <line key={y} x1={50} y1={y} x2={110} y2={y} stroke="#1a1a1a" strokeWidth={4} strokeLinecap="round" />
      ))}

      {/* LED */}
      {ledOn && <circle cx={50} cy={152} r={20} fill="#ff3b30" opacity={0.35} />}
      <circle
        cx={50}
        cy={152}
        r={10}
        fill={ledOn ? "#ff3b30" : "#6b1a17"}
        {...outlineProps}
        strokeWidth={3.5}
      />
      {ledOn && <circle cx={47} cy={149} r={3} fill="#ffffff" opacity={0.8} />}

      {/* Botões */}
      <rect x={78} y={140} width={18} height={24} rx={5} fill="#ffd740" {...outlineProps} strokeWidth={3.5} />
      <rect x={104} y={140} width={18} height={24} rx={5} fill="#cfd8dc" {...outlineProps} strokeWidth={3.5} />
    </svg>
  );
};

// ---------- Caneca de café ----------

const SteamWisp: React.FC<{ frame: number; index: number; x: number }> = ({
  frame,
  index,
  x,
}) => {
  const cycle = 60;
  const t = ((frame + index * 20) % cycle) / cycle;
  const y = 78 - t * 46;
  const opacity = Math.sin(t * Math.PI);
  const sway = Math.sin(frame * 0.12 + index * 2) * 4;
  const d = `M${x + sway} ${y} q 8 -10 0 -20 q -8 -10 0 -20`;
  return (
    <g opacity={opacity} fill="none" strokeLinecap="round">
      <path d={d} stroke={OUTLINE} strokeWidth={10} />
      <path d={d} stroke="#f5f5f5" strokeWidth={5} />
    </g>
  );
};

export const CoffeeMug: React.FC<BaseProps & { color?: string }> = ({
  color = "#e74c3c",
  size = 200,
  style,
}) => {
  const frame = useCurrentFrame();
  const width = (size * 160) / 200;

  return (
    <svg
      viewBox="0 0 160 200"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {/* Fumacinha */}
      {[55, 75, 95].map((x, i) => (
        <SteamWisp key={x} frame={frame} index={i} x={x} />
      ))}

      {/* Alça */}
      <path
        d="M118 112 C 152 112, 152 162, 118 162"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={20}
        strokeLinecap="round"
      />
      <path
        d="M118 112 C 152 112, 152 162, 118 162"
        fill="none"
        stroke={color}
        strokeWidth={11}
        strokeLinecap="round"
      />

      {/* Corpo */}
      <path
        d="M30 92 L120 92 L120 170 Q120 186 104 186 L46 186 Q30 186 30 170 Z"
        fill={color}
        {...outlineProps}
      />
      {/* Faixa decorativa */}
      <rect x={30} y={128} width={90} height={14} fill="#ffffff" opacity={0.85} />
      <line x1={30} y1={128} x2={120} y2={128} {...outlineProps} strokeWidth={3} />
      <line x1={30} y1={142} x2={120} y2={142} {...outlineProps} strokeWidth={3} />
      {/* Brilho */}
      <rect x={38} y={104} width={7} height={18} rx={3.5} fill="#ffffff" opacity={0.5} />

      {/* Café */}
      <ellipse cx={75} cy={92} rx={45} ry={10} fill="#5d3a1a" {...outlineProps} />
    </svg>
  );
};

// ---------- Tanque de oxigênio ----------

export const OxygenTank: React.FC<
  BaseProps & { color?: string; level?: number }
> = ({ color = "#2e9e5b", level = 0.8, size = 240, style }) => {
  const width = (size * 120) / 240;
  // ponteiro do manômetro: -120° (vazio) até +120° (cheio)
  const needleAngle = -120 + Math.max(0, Math.min(1, level)) * 240;

  return (
    <svg
      viewBox="0 0 120 240"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {/* Válvula */}
      <rect x={36} y={12} width={48} height={11} rx={5} fill="#ffd740" {...outlineProps} strokeWidth={3.5} />
      <rect x={48} y={22} width={24} height={32} rx={4} fill="#9ea7b0" {...outlineProps} />

      {/* Cano + manômetro */}
      <line x1={72} y1={38} x2={88} y2={38} {...outlineProps} strokeWidth={6} />
      <circle cx={98} cy={38} r={14} fill="#ffffff" {...outlineProps} strokeWidth={3.5} />
      <line
        x1={98}
        y1={38}
        x2={98}
        y2={28}
        stroke="#e53935"
        strokeWidth={3}
        strokeLinecap="round"
        transform={`rotate(${needleAngle} 98 38)`}
      />
      <circle cx={98} cy={38} r={2.5} fill={OUTLINE} />

      {/* Cilindro */}
      <rect x={25} y={50} width={70} height={182} rx={35} fill={color} {...outlineProps} />
      {/* Brilho */}
      <rect x={36} y={70} width={8} height={140} rx={4} fill="#ffffff" opacity={0.35} />

      {/* Etiqueta */}
      <rect x={27} y={118} width={66} height={42} fill="#f5f5f5" />
      <line x1={27} y1={118} x2={93} y2={118} {...outlineProps} strokeWidth={3.5} />
      <line x1={27} y1={160} x2={93} y2={160} {...outlineProps} strokeWidth={3.5} />
      <text
        x={60}
        y={148}
        textAnchor="middle"
        fontFamily="Arial Black, Arial, sans-serif"
        fontWeight={900}
        fontSize={26}
        fill={OUTLINE}
      >
        O₂
      </text>
    </svg>
  );
};
