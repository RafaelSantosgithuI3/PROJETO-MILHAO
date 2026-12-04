import React from "react";
import {
  AbsoluteFill,
  interpolateColors,
  random,
  useCurrentFrame,
} from "remotion";
import { BrokenAntennaGraphic } from "./Props";
import { OUTLINE, outlineProps, useSvgId } from "./style";

export type BackgroundVariant = "control-room" | "corridor" | "window-storm";
export type BackgroundLayout = "landscape" | "vertical";

export type BackgroundBaseProps = {
  variant: BackgroundVariant;
  alertMode?: boolean;
  /** Mostra a antena quebrada lá fora (control-room e window-storm). Padrão: true */
  showAntenna?: boolean;
  /**
   * Se true, o BackgroundBase só escurece o cenário e acende a luz de emergência;
   * o pulso vermelho/feixe/vinheta fica para o <AlertLighting>, que deve ser
   * renderizado POR CIMA dos personagens.
   */
  separateAlertLayer?: boolean;
  /** 'landscape' (1920x1080) ou 'vertical' (1080x1920 tela cheia 9:16). Padrão: 'landscape'. */
  layout?: BackgroundLayout;
};

const W = 1920;
const H = 1080;
const VW = 1080;
const VH = 1920;

const FRAME_DARK = "#262a31";
const CEILING = "#2a2e35";
const FLOOR = "#2c3038";
const PANEL_A = "#3e4551";
const PANEL_B = "#464e5b";
const RIVET = "#2a2f37";

const pulseAt = (frame: number) => (Math.sin(frame * 0.2) + 1) / 2;

// ---------- Peças reutilizáveis ----------

const MetalPanels: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cols: number;
  rows: number;
}> = ({ x, y, w, h, cols, rows }) => {
  const cw = w / cols;
  const ch = h / rows;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + c * cw;
      const cy = y + r * ch;
      const inset = 16;
      cells.push(
        <g key={`${r}-${c}`}>
          <rect
            x={cx}
            y={cy}
            width={cw}
            height={ch}
            fill={(r + c) % 2 === 0 ? PANEL_A : PANEL_B}
            {...outlineProps}
          />
          <line
            x1={cx + 10}
            y1={cy + 7}
            x2={cx + cw - 10}
            y2={cy + 7}
            stroke="#59626f"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {[
            [cx + inset, cy + inset],
            [cx + cw - inset, cy + inset],
            [cx + inset, cy + ch - inset],
            [cx + cw - inset, cy + ch - inset],
          ].map(([rx, ry], i) => (
            <circle key={i} cx={rx} cy={ry} r={4.5} fill={RIVET} />
          ))}
        </g>,
      );
    }
  }
  return <g>{cells}</g>;
};

type Mood = "day" | "dark" | "storm";

const PALETTES: Record<
  Mood,
  { sky: string[]; far: string; near: string; ground: string; dust: string; cloud: string }
> = {
  day: {
    sky: ["#f0a86b"],
    far: "#d27643",
    near: "#b04a22",
    ground: "#8a3214",
    dust: "#c8603a",
    cloud: "#f3b483",
  },
  dark: {
    // céu escuro alienígena em faixas chapadas
    sky: ["#1b0d22", "#2c1230", "#45182c", "#6b2422"],
    far: "#4a1c1a",
    near: "#34130f",
    ground: "#240c08",
    dust: "#c4532c",
    cloud: "#5a2020",
  },
  storm: {
    sky: ["#a9461f"],
    far: "#8f3a1a",
    near: "#7a2f15",
    ground: "#5e2210",
    dust: "#e08a55",
    cloud: "#c45a2c",
  },
};

/** Paisagem marciana com poeira em camadas (parallax) e antena opcional. */
const MarsView: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  mood?: Mood;
  seed: string;
  /** Antena: posição (0..1 da largura) e largura relativa. */
  antenna?: { ax: number; aw: number };
}> = ({ x, y, w, h, mood = "day", seed, antenna }) => {
  const frame = useCurrentFrame();
  const pal = PALETTES[mood];
  const storm = mood === "storm";

  const toPts = (pts: [number, number][]) =>
    pts.map(([px, py]) => `${x + px * w},${y + py * h}`).join(" ");

  const farPts = toPts([
    [0, 0.6], [0.08, 0.48], [0.18, 0.55], [0.3, 0.4], [0.42, 0.54],
    [0.55, 0.45], [0.68, 0.57], [0.8, 0.42], [0.92, 0.53], [1, 0.48],
    [1, 0.8], [0, 0.8],
  ]);
  const nearPts = toPts([
    [0, 0.72], [0.12, 0.64], [0.25, 0.7], [0.4, 0.6], [0.52, 0.69],
    [0.66, 0.63], [0.8, 0.71], [0.9, 0.62], [1, 0.68], [1, 0.85], [0, 0.85],
  ]);

  /** Uma camada de poeira: quanto mais perto, maior e mais rápida. */
  const dustLayer = (
    name: string,
    count: number,
    speed: [number, number],
    size: [number, number],
    opacity: [number, number],
    yRange: [number, number] = [0, 1],
  ) => {
    const travel = w + 300;
    return new Array(count).fill(0).map((_, i) => {
      const r1 = random(`${seed}-${name}-x-${i}`);
      const r2 = random(`${seed}-${name}-y-${i}`);
      const r3 = random(`${seed}-${name}-s-${i}`);
      const sp = speed[0] + r3 * (speed[1] - speed[0]);
      const px = x - 150 + ((r1 * travel + frame * sp) % travel);
      const py =
        y + (yRange[0] + r2 * (yRange[1] - yRange[0])) * h +
        Math.sin(frame * 0.05 + i) * (storm ? 12 : 5);
      const s = size[0] + r3 * (size[1] - size[0]);
      return (
        <ellipse
          key={`${name}-${i}`}
          cx={px}
          cy={py}
          rx={s}
          ry={s * 0.35}
          fill={pal.dust}
          opacity={opacity[0] + r2 * (opacity[1] - opacity[0])}
        />
      );
    });
  };

  const k = storm ? 2.2 : 1;
  const farDust = dustLayer("far", storm ? 40 : 22, [0.6 * k, 1.4 * k], [3, 7], [0.2, 0.4], [0, 0.75]);
  const midDust = dustLayer("mid", storm ? 40 : 18, [2 * k * 2, 4 * k * 2], [6, 14], [0.35, 0.6]);
  const nearDust = dustLayer("near", storm ? 26 : 10, [7 * k * 2, 12 * k * 2], [14, 30], [0.4, 0.7]);

  // Nuvens de poeira (blobs chapados)
  const cloudCount = storm ? 6 : 3;
  const cloudTravel = w + 600;
  const clouds = new Array(cloudCount).fill(0).map((_, i) => {
    const r1 = random(`${seed}-cx-${i}`);
    const r2 = random(`${seed}-cy-${i}`);
    const speed = storm ? 5 + r2 * 4 : 0.6 + r2 * 0.6;
    const cx = x - 300 + ((r1 * cloudTravel + frame * speed) % cloudTravel);
    const cy = y + h * (storm ? 0.15 + r2 * 0.7 : 0.12 + r2 * 0.3);
    const sc = storm ? 1.4 : 1;
    return (
      <g
        key={i}
        transform={`translate(${cx} ${cy}) scale(${sc})`}
        fill={pal.cloud}
        opacity={storm ? 0.55 : 0.6}
      >
        <circle cx={0} cy={0} r={50} />
        <circle cx={55} cy={-15} r={60} />
        <circle cx={115} cy={5} r={45} />
        <rect x={0} y={0} width={115} height={50} />
      </g>
    );
  });

  // Rajadas de vento (tempestade)
  const streaks = storm
    ? new Array(14).fill(0).map((_, i) => {
        const r1 = random(`${seed}-wx-${i}`);
        const r2 = random(`${seed}-wy-${i}`);
        const len = 120 + r2 * 220;
        const t = w + len + 200;
        const sx = x - len + ((r1 * t + frame * (28 + r2 * 18)) % t);
        const sy = y + r2 * h;
        return (
          <path
            key={i}
            d={`M${sx} ${sy} q ${len / 2} -18 ${len} 0`}
            stroke="#f2b080"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            opacity={0.55}
          />
        );
      })
    : null;

  // Estrelas (céu escuro)
  const stars =
    mood === "dark"
      ? new Array(26).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={x + random(`${seed}-st-x-${i}`) * w}
            cy={y + random(`${seed}-st-y-${i}`) * h * 0.4}
            r={1.5 + random(`${seed}-st-r-${i}`) * 2}
            fill="#ffe9d6"
            opacity={0.4 + 0.4 * Math.abs(Math.sin(frame * 0.05 + i))}
          />
        ))
      : null;

  const bandH = h / pal.sky.length;
  const groundY = y + h * 0.88;
  const antennaScale = antenna ? (w * antenna.aw) / 400 : 1;

  return (
    <g>
      {pal.sky.map((c, i) => (
        <rect key={c} x={x} y={y + i * bandH * 0.6} width={w} height={h} fill={c} />
      ))}
      {stars}
      {mood === "dark" ? (
        <>
          <circle cx={x + w * 0.82} cy={y + h * 0.18} r={h * 0.07} fill="#e8d9c4" {...outlineProps} strokeWidth={3} />
          <circle cx={x + w * 0.85} cy={y + h * 0.16} r={h * 0.02} fill="#cbb9a2" />
          <circle cx={x + w * 0.12} cy={y + h * 0.12} r={h * 0.03} fill="#c79b8a" {...outlineProps} strokeWidth={3} />
        </>
      ) : (
        <circle
          cx={x + w * 0.78}
          cy={y + h * 0.22}
          r={h * 0.08}
          fill="#fde2b8"
          opacity={storm ? 0.25 : 1}
        />
      )}
      {clouds.slice(0, Math.ceil(cloudCount / 2))}
      {farDust}
      <polygon points={farPts} fill={pal.far} />
      <polygon points={nearPts} fill={pal.near} />
      <rect x={x} y={y + h * 0.82} width={w} height={h * 0.18} fill={pal.ground} />
      {clouds.slice(Math.ceil(cloudCount / 2))}
      {midDust}
      {storm && (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill="#c4683a"
          opacity={0.2 + Math.sin(frame * 0.1) * 0.06}
        />
      )}
      {antenna && (
        <g
          transform={`translate(${x + w * antenna.ax} ${groundY - 292 * antennaScale}) scale(${antennaScale})`}
        >
          <BrokenAntennaGraphic seed={`${seed}-ant`} />
        </g>
      )}
      {nearDust}
      {streaks}
    </g>
  );
};

const Bolt: React.FC<{ cx: number; cy: number; r?: number }> = ({ cx, cy, r = 6 }) => (
  <circle cx={cx} cy={cy} r={r} fill="#5b6472" {...outlineProps} strokeWidth={3} />
);

/** Janela retangular arredondada (usada no window-storm). */
const MarsWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  mood?: Mood;
  bars?: number[];
  antenna?: { ax: number; aw: number };
  idPrefix: string;
}> = ({ x, y, w, h, rx, mood = "day", bars = [], antenna, idPrefix }) => {
  const clipId = `${idPrefix}-clip`;
  const pad = 22;
  const boltsTop = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => x + t * w);
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={w} height={h} rx={rx} />
        </clipPath>
      </defs>
      <rect
        x={x - pad}
        y={y - pad}
        width={w + pad * 2}
        height={h + pad * 2}
        rx={rx + 16}
        fill={FRAME_DARK}
        {...outlineProps}
      />
      <g clipPath={`url(#${clipId})`}>
        <MarsView x={x} y={y} w={w} h={h} mood={mood} seed={idPrefix} antenna={antenna} />
        <GlassGlare x={x} y={y} w={w} h={h} />
      </g>
      {bars.map((bx) => (
        <rect key={bx} x={bx - 9} y={y} width={18} height={h} fill={FRAME_DARK} {...outlineProps} />
      ))}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" {...outlineProps} />
      {boltsTop.map((bx) => (
        <React.Fragment key={bx}>
          <Bolt cx={bx} cy={y - pad / 2} />
          <Bolt cx={bx} cy={y + h + pad / 2} />
        </React.Fragment>
      ))}
    </g>
  );
};

const GlassGlare: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <>
    <polygon
      points={`${x + w * 0.08},${y + h} ${x + w * 0.22},${y} ${x + w * 0.3},${y} ${x + w * 0.16},${y + h}`}
      fill="#ffffff"
      opacity={0.07}
    />
    <polygon
      points={`${x + w * 0.2},${y + h} ${x + w * 0.34},${y} ${x + w * 0.37},${y} ${x + w * 0.23},${y + h}`}
      fill="#ffffff"
      opacity={0.07}
    />
  </>
);

const chamfer = (x: number, y: number, w: number, h: number, c: number) =>
  [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ] as [number, number][];

const toPoints = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

/** Janela panorâmica reforçada com moldura chanfrada e parafusos. */
const PanoramicWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  showAntenna: boolean;
  idPrefix: string;
}> = ({ x, y, w, h, showAntenna, idPrefix }) => {
  const clipId = `${idPrefix}-pano`;
  const c = 50;
  const outer = chamfer(x - 40, y - 40, w + 80, h + 80, c + 24);
  const bevel = chamfer(x - 20, y - 20, w + 40, h + 40, c + 12);
  const inner = chamfer(x, y, w, h, c);
  const mullions = [x + w / 3, x + (2 * w) / 3];
  const boltXs = new Array(9).fill(0).map((_, i) => x + 40 + (i * (w - 80)) / 8);
  const boltYs = [y + h * 0.3, y + h * 0.7];

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <polygon points={toPoints(inner)} />
        </clipPath>
      </defs>
      <polygon points={toPoints(outer)} fill="#1f2329" {...outlineProps} />
      <polygon points={toPoints(bevel)} fill="#4a525e" {...outlineProps} />
      {/* arestas do chanfro (profundidade) */}
      {outer.map((p, i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={inner[i][0]} y2={inner[i][1]} stroke={OUTLINE} strokeWidth={3} />
      ))}
      <g clipPath={`url(#${clipId})`}>
        <MarsView
          x={x}
          y={y}
          w={w}
          h={h}
          mood="dark"
          seed={`${idPrefix}-mars`}
          antenna={showAntenna ? { ax: 0.37, aw: 0.28 } : undefined}
        />
        <GlassGlare x={x} y={y} w={w} h={h} />
      </g>
      {mullions.map((mx) => (
        <g key={mx}>
          <rect x={mx - 11} y={y} width={22} height={h} fill="#2b3038" {...outlineProps} />
          <Bolt cx={mx} cy={y + h * 0.5} r={5} />
        </g>
      ))}
      <polygon points={toPoints(inner)} fill="none" {...outlineProps} strokeWidth={5} />
      {boltXs.map((bx) => (
        <React.Fragment key={bx}>
          <Bolt cx={bx} cy={y - 30} />
          <Bolt cx={bx} cy={y + h + 30} />
        </React.Fragment>
      ))}
      {boltYs.map((by) => (
        <React.Fragment key={by}>
          <Bolt cx={x - 30} cy={by} />
          <Bolt cx={x + w + 30} cy={by} />
        </React.Fragment>
      ))}
    </g>
  );
};

// ---------- Sala de controle ----------

const Pipe: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({
  x,
  y,
  w,
  h,
  color = "#6b7584",
}) => {
  const vertical = h > w;
  const joints = vertical
    ? new Array(Math.floor(h / 170)).fill(0).map((_, i) => y + 90 + i * 170)
    : new Array(Math.floor(w / 170)).fill(0).map((_, i) => x + 90 + i * 170);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} {...outlineProps} />
      {vertical ? (
        <rect x={x + 6} y={y} width={5} height={h} fill="#ffffff" opacity={0.18} />
      ) : (
        <rect x={x} y={y + 6} width={w} height={5} fill="#ffffff" opacity={0.18} />
      )}
      {joints.map((j) =>
        vertical ? (
          <rect key={j} x={x - 6} y={j} width={w + 12} height={16} rx={3} fill="#545d6a" {...outlineProps} strokeWidth={3} />
        ) : (
          <rect key={j} x={j} y={y - 6} width={16} height={h + 12} rx={3} fill="#545d6a" {...outlineProps} strokeWidth={3} />
        ),
      )}
    </g>
  );
};

const HangingCable: React.FC<{ d: string; color: string }> = ({ d, color }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={OUTLINE} strokeWidth={11} />
    <path d={d} stroke={color} strokeWidth={6} />
  </g>
);

const Monitor: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  screen: string;
  glowId: string;
  children: React.ReactNode;
}> = ({ x, y, w, h, screen, glowId, children }) => (
  <g>
    {/* brilho projetado pela tela */}
    <ellipse cx={x + w / 2} cy={y + h / 2 + 20} rx={w * 0.95} ry={h * 1.1} fill={`url(#${glowId})`} />
    <rect x={x + w / 2 - 20} y={y + h - 4} width={40} height={36} fill="#2a2e35" {...outlineProps} />
    <rect x={x} y={y} width={w} height={h} rx={12} fill={FRAME_DARK} {...outlineProps} />
    <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} rx={6} fill={screen} {...outlineProps} strokeWidth={3} />
    {children}
    {[0.3, 0.55, 0.8].map((t) => (
      <line key={t} x1={x + 14} y1={y + h * t} x2={x + w - 14} y2={y + h * t} stroke="#ffffff" strokeWidth={2} opacity={0.06} />
    ))}
  </g>
);

const MONO = "'Courier New', Consolas, monospace";

const ControlRoom: React.FC<{ idPrefix: string; showAntenna: boolean; alertMode: boolean }> = ({
  idPrefix,
  showAntenna,
  alertMode,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05);
  const buttonColors = ["#ff5252", "#ffd740", "#69f0ae", "#40c4ff"];
  const offlineOn = Math.floor(frame / 15) % 2 === 0;
  const hazardId = `${idPrefix}-hazard`;
  const gGreen = `${idPrefix}-g-green`;
  const gRed = `${idPrefix}-g-red`;
  const gAmber = `${idPrefix}-g-amber`;

  // Monitores
  const M1 = { x: 110, y: 610, w: 330, h: 170 };
  const M2 = { x: 1480, y: 610, w: 330, h: 170 };
  const M3 = { x: 795, y: 610, w: 330, h: 170 };

  // Gráfico animado (monitor 3)
  const graphPts = new Array(25)
    .fill(0)
    .map((_, i) => {
      const gx = M3.x + 30 + i * ((M3.w - 60) / 24);
      const gy =
        M3.y + 110 -
        (Math.sin(i * 0.6 + frame * 0.18) * 16 +
          Math.sin(i * 1.7 + frame * 0.33) * 9 +
          (random(`${idPrefix}-spk-${i}-${Math.floor(frame / 6)}`) - 0.5) * 12);
      return `${gx},${gy}`;
    })
    .join(" ");
  const scanX = M3.x + 30 + ((frame * 4) % (M3.w - 60));

  return (
    <g>
      <defs>
        <pattern id={hazardId} width={36} height={36} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={36} fill="#ffd400" />
          <rect x={18} width={18} height={36} fill="#1a1a1a" />
        </pattern>
        {[
          [gGreen, "#39ff88"],
          [gRed, "#ff3b30"],
          [gAmber, "#ffb300"],
        ].map(([id, c]) => (
          <radialGradient key={id} id={id}>
            <stop offset="0%" stopColor={c} stopOpacity={0.32} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>

      {/* Parede */}
      <MetalPanels x={0} y={80} w={W} h={730} cols={8} rows={3} />

      {/* Tubulações laterais */}
      <Pipe x={30} y={80} w={30} h={730} />
      <Pipe x={68} y={80} w={18} h={730} color="#8d6e63" />
      <Pipe x={1834} y={80} w={18} h={730} color="#8d6e63" />
      <Pipe x={1860} y={80} w={30} h={730} />
      <Pipe x={0} y={96} w={380} h={22} color="#5d6b7a" />
      <Pipe x={1540} y={96} w={380} h={22} color="#5d6b7a" />

      {/* Janela panorâmica */}
      <PanoramicWindow x={450} y={140} w={1020} h={390} showAntenna={showAntenna} idPrefix={`${idPrefix}-win`} />

      {/* Painel de medidores (esquerda, acima do rádio) */}
      <rect x={120} y={150} width={280} height={170} rx={14} fill={FRAME_DARK} {...outlineProps} />
      {[180, 260, 340].map((gx, i) => (
        <g key={gx}>
          <circle cx={gx} cy={215} r={30} fill="#eceff1" {...outlineProps} />
          <line
            x1={gx}
            y1={215}
            x2={gx}
            y2={193}
            stroke="#e53935"
            strokeWidth={4}
            strokeLinecap="round"
            transform={`rotate(${Math.sin(frame * 0.07 + i * 2) * 50} ${gx} 215)`}
          />
          <circle cx={gx} cy={215} r={4} fill={OUTLINE} />
          <rect x={gx - 22} y={262} width={44} height={36} rx={6} fill="#1d2127" {...outlineProps} strokeWidth={3} />
          <rect
            x={gx - 16}
            y={292 - (8 + (Math.sin(frame * 0.09 + i) + 1) * 9)}
            width={32}
            height={8 + (Math.sin(frame * 0.09 + i) + 1) * 9}
            rx={3}
            fill={buttonColors[i + 1]}
          />
        </g>
      ))}

      {/* Painel elétrico (direita) */}
      <line x1={1660} y1={118} x2={1660} y2={150} {...outlineProps} strokeWidth={14} />
      <rect x={1530} y={150} width={270} height={380} rx={12} fill="#4f5866" {...outlineProps} />
      <rect x={1550} y={170} width={230} height={250} rx={8} fill="#3d4450" {...outlineProps} strokeWidth={3} />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2].map((c) => (
          <g key={`${r}-${c}`}>
            <rect x={1572 + c * 70} y={188 + r * 56} width={48} height={40} rx={5} fill="#2a2f37" {...outlineProps} strokeWidth={3} />
            <rect
              x={1588 + c * 70}
              y={(r + c) % 3 === 0 ? 210 + r * 56 : 194 + r * 56}
              width={16}
              height={16}
              rx={3}
              fill={(r + c) % 3 === 0 ? "#ff5252" : "#cfd8dc"}
            />
          </g>
        )),
      )}
      <rect x={1550} y={440} width={230} height={70} rx={6} fill={`url(#${hazardId})`} {...outlineProps} strokeWidth={3} />
      {/* adesivo de alerta */}
      <polygon points="1665,438 1705,504 1625,504" fill="#ffd400" {...outlineProps} />
      <path d="M1670 452 L1656 480 L1667 480 L1660 498 L1678 468 L1667 468 Z" fill={OUTLINE} />

      {/* Cabos pendurados no teto */}
      <HangingCable d={`M170 78 Q 320 ${200 + sway * 6} 470 78`} color="#2f3540" />
      <HangingCable d={`M260 78 Q 400 ${160 + sway * 4} 540 78`} color="#b23a3a" />
      <HangingCable d={`M1390 78 Q 1560 ${215 + sway * 6} 1740 78`} color="#3a5a8c" />
      <HangingCable
        d={`M1260 78 C 1264 130, ${1250 + sway * 6} 180, ${1244 + sway * 10} 220`}
        color="#2f3540"
      />
      <rect
        x={1232 + sway * 10}
        y={216}
        width={24}
        height={30}
        rx={4}
        fill="#ffd740"
        {...outlineProps}
        strokeWidth={3}
        transform={`rotate(${sway * 8} ${1244 + sway * 10} 220)`}
      />

      {/* Teto */}
      <rect x={-10} y={-10} width={W + 20} height={90} fill={CEILING} {...outlineProps} />
      {[360, 1560].map((lx) => (
        <rect
          key={lx}
          x={lx - 130}
          y={30}
          width={260}
          height={24}
          rx={8}
          fill={alertMode ? "#4a3f36" : "#fff2c4"}
          {...outlineProps}
        />
      ))}

      {/* Piso */}
      <rect x={-10} y={810} width={W + 20} height={280} fill={FLOOR} {...outlineProps} />

      {/* Monitores */}
      <Monitor {...M1} screen="#062b1a" glowId={gGreen}>
        <text x={M1.x + 32} y={M1.y + 70} fontFamily={MONO} fontWeight={900} fontSize={44} fill="#39ff88">
          O₂: 100%
        </text>
        <rect x={M1.x + 32} y={M1.y + 96} width={M1.w - 64} height={36} rx={4} fill="none" stroke="#39ff88" strokeWidth={4} />
        <rect x={M1.x + 40} y={M1.y + 104} width={M1.w - 80} height={20} rx={2} fill="#39ff88" />
      </Monitor>

      <Monitor {...M3} screen="#2a1a04" glowId={gAmber}>
        <text x={M3.x + 30} y={M3.y + 44} fontFamily={MONO} fontWeight={900} fontSize={22} fill="#ffb300">
          TEMPESTADE / RAD
        </text>
        <line x1={M3.x + 30} y1={M3.y + 110} x2={M3.x + M3.w - 30} y2={M3.y + 110} stroke="#ffb300" strokeWidth={2} opacity={0.35} />
        <polyline points={graphPts} fill="none" stroke="#ffb300" strokeWidth={4} strokeLinejoin="round" />
        <line x1={scanX} y1={M3.y + 56} x2={scanX} y2={M3.y + M3.h - 20} stroke="#fff3c4" strokeWidth={2} opacity={0.6} />
      </Monitor>

      <Monitor {...M2} screen="#2a0707" glowId={gRed}>
        <text x={M2.x + 28} y={M2.y + 66} fontFamily={MONO} fontWeight={900} fontSize={30} fill="#ff8a80">
          SINAL:
        </text>
        <text
          x={M2.x + 28}
          y={M2.y + 118}
          fontFamily={MONO}
          fontWeight={900}
          fontSize={42}
          fill={offlineOn ? "#ff3b30" : "#5a1512"}
        >
          OFFLINE
        </text>
        {/* ícone de antena cortada */}
        <g transform={`translate(${M2.x + 268} ${M2.y + 92})`} opacity={offlineOn ? 1 : 0.45}>
          <line x1={0} y1={-12} x2={0} y2={34} stroke="#ff8a80" strokeWidth={5} strokeLinecap="round" />
          <line x1={-14} y1={34} x2={14} y2={34} stroke="#ff8a80" strokeWidth={5} strokeLinecap="round" />
          <path d="M-16 -26 A 22 22 0 0 0 -16 2" fill="none" stroke="#ff8a80" strokeWidth={4} strokeLinecap="round" />
          <path d="M16 -26 A 22 22 0 0 1 16 2" fill="none" stroke="#ff8a80" strokeWidth={4} strokeLinecap="round" />
          <line x1={-26} y1={-34} x2={26} y2={38} stroke="#ff3b30" strokeWidth={6} strokeLinecap="round" />
        </g>
      </Monitor>

      {/* Console de comando: bancada inclinada */}
      <polygon points={`40,800 ${W - 40},800 ${W},910 0,910`} fill="#5b6472" {...outlineProps} />
      <polygon points={`40,800 ${W - 40},800 ${W - 34},814 34,814`} fill="#6e7886" />
      <rect x={-10} y={910} width={W + 20} height={180} fill="#3b414b" {...outlineProps} />
      <rect x={-10} y={910} width={W + 20} height={16} fill={`url(#${hazardId})`} {...outlineProps} strokeWidth={3} />
      {[300, 700, 1220, 1620].map((vx) => (
        <g key={vx}>
          {[0, 1, 2].map((i) => (
            <line key={i} x1={vx} y1={960 + i * 22} x2={vx + 120} y2={960 + i * 22} stroke="#2a2f37" strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      ))}

      {/* Botões luminosos */}
      {new Array(22).fill(0).map((_, i) => {
        const bx = 180 + i * 72;
        const on = Math.floor((frame + i * 7) / 12) % 3 !== 0;
        const color = buttonColors[i % 4];
        return (
          <g key={i}>
            {on && <ellipse cx={bx + 20} cy={834} rx={30} ry={16} fill={color} opacity={0.3} />}
            <rect x={bx} y={824} width={40} height={20} rx={6} fill={on ? color : "#2f343c"} {...outlineProps} strokeWidth={3} />
          </g>
        );
      })}
      {/* Interruptores e alavancas */}
      {new Array(12).fill(0).map((_, i) => (
        <rect key={i} x={260 + i * 40} y={866} width={18} height={26} rx={4} fill={i % 3 === 0 ? "#ffd740" : "#cfd8dc"} {...outlineProps} strokeWidth={3} />
      ))}
      {[1180, 1260, 1340].map((lx, i) => {
        const ang = -25 + i * 22;
        return (
          <g key={lx}>
            <rect x={lx - 20} y={872} width={40} height={20} rx={5} fill="#2a2f37" {...outlineProps} strokeWidth={3} />
            <g transform={`rotate(${ang} ${lx} 882)`}>
              <line x1={lx} y1={882} x2={lx} y2={836} {...outlineProps} strokeWidth={7} />
              <circle cx={lx} cy={832} r={11} fill={i === 1 ? "#ff5252" : "#40c4ff"} {...outlineProps} strokeWidth={3} />
            </g>
          </g>
        );
      })}
      <circle cx={1560} cy={878} r={20} fill="#c62828" {...outlineProps} />
      <circle cx={1554} cy={872} r={6} fill="#ffffff" opacity={0.5} />
    </g>
  );
};

/** Luz de emergência fixada no teto da sala de controle. */
const EmergencyLamp: React.FC<{ lit: boolean; idPrefix: string }> = ({ lit, idPrefix }) => {
  const frame = useCurrentFrame();
  const pulse = lit ? pulseAt(frame) : 0;
  const haloId = `${idPrefix}-halo`;
  return (
    <g>
      <defs>
        <radialGradient id={haloId}>
          <stop offset="0%" stopColor="#ff2a1a" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#ff2a1a" stopOpacity={0} />
        </radialGradient>
      </defs>
      {lit && <circle cx={960} cy={100} r={260} fill={`url(#${haloId})`} opacity={pulse} />}
      <rect x={905} y={62} width={110} height={30} rx={6} fill="#1f2329" {...outlineProps} />
      <path
        d="M918 92 A 42 42 0 0 0 1002 92 Z"
        fill={lit ? interpolateColors(pulse, [0, 1], ["#7a1512", "#ff4136"]) : "#5a1512"}
        {...outlineProps}
      />
      {/* grade de proteção */}
      <path d="M940 92 L944 128 M960 92 L960 134 M980 92 L976 128" stroke={OUTLINE} strokeWidth={3} />
      <path d="M934 104 Q 960 112 986 104" fill="none" stroke={OUTLINE} strokeWidth={3} />
      <path d="M934 98 A 24 24 0 0 0 948 118" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={lit ? 0.4 + pulse * 0.5 : 0.25} />
    </g>
  );
};

// ---------- Corredor ----------

const Corridor: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const clipId = `${idPrefix}-port`;
  const leftAt = (t: number) => ({ x: 660 * t, top: 300 * t, bottom: 1080 - 320 * t });
  const rightAt = (t: number) => ({ x: W - 660 * t, top: 300 * t, bottom: 1080 - 320 * t });
  const panelTs = [0.25, 0.5, 0.7, 0.85];

  const lights = [
    [0.08, 0.2],
    [0.4, 0.48],
    [0.62, 0.67],
    [0.78, 0.81],
  ].map(([t1, t2], i) => {
    const hw = (t: number) => (960 - 660 * t) * 0.16;
    const yy = (t: number) => 300 * t;
    return (
      <polygon
        key={i}
        points={`${960 - hw(t1)},${yy(t1)} ${960 + hw(t1)},${yy(t1)} ${960 + hw(t2)},${yy(t2)} ${960 - hw(t2)},${yy(t2)}`}
        fill="#fff3c9"
        {...outlineProps}
      />
    );
  });

  const band = (f1: number, f2: number, side: "l" | "r") => {
    const xEdge = side === "l" ? 0 : W;
    const xBack = side === "l" ? 660 : 1260;
    return `${xEdge},${f1 * 1080} ${xBack},${300 + f1 * 460} ${xBack},${300 + f2 * 460} ${xEdge},${f2 * 1080}`;
  };

  return (
    <g>
      <polygon points={`0,0 ${W},0 1260,300 660,300`} fill={CEILING} {...outlineProps} />
      {lights}
      <polygon points={`0,${H} ${W},${H} 1260,760 660,760`} fill={FLOOR} {...outlineProps} />
      {[0.15, 0.4, 0.6, 0.78].map((t) => {
        const y = 760 + 320 * (1 - t);
        const hw = 300 + 660 * (1 - t);
        return <line key={t} x1={960 - hw} y1={y} x2={960 + hw} y2={y} stroke="#383d46" strokeWidth={4} />;
      })}
      <line x1={760} y1={760} x2={420} y2={H} stroke="#c9a227" strokeWidth={8} />
      <line x1={1160} y1={760} x2={1500} y2={H} stroke="#c9a227" strokeWidth={8} />

      <polygon points={`0,0 660,300 660,760 0,${H}`} fill={PANEL_A} {...outlineProps} />
      {panelTs.map((t) => {
        const p = leftAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={band(0.82, 0.88, "l")} fill="#c9a227" {...outlineProps} />
      <polygon points={`${W},0 1260,300 1260,760 ${W},${H}`} fill={PANEL_B} {...outlineProps} />
      {panelTs.map((t) => {
        const p = rightAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={band(0.82, 0.88, "r")} fill="#c9a227" {...outlineProps} />

      <line x1={0} y1={162} x2={660} y2={369} stroke={OUTLINE} strokeWidth={36} />
      <line x1={0} y1={162} x2={660} y2={369} stroke="#7b8594" strokeWidth={26} />
      <line x1={W} y1={216} x2={1260} y2={392} stroke={OUTLINE} strokeWidth={36} />
      <line x1={W} y1={216} x2={1260} y2={392} stroke="#8d6e63" strokeWidth={26} />

      <MetalPanels x={660} y={300} w={600} h={460} cols={3} rows={2} />
      <defs>
        <clipPath id={clipId}>
          <circle cx={960} cy={510} r={120} />
        </clipPath>
      </defs>
      <circle cx={960} cy={510} r={145} fill={FRAME_DARK} {...outlineProps} />
      <g clipPath={`url(#${clipId})`}>
        <MarsView x={840} y={390} w={240} h={240} mood="dark" seed={`${idPrefix}-mars`} />
      </g>
      <circle cx={960} cy={510} r={120} fill="none" {...outlineProps} />
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Bolt key={i} cx={960 + Math.cos(a) * 133} cy={510 + Math.sin(a) * 133} />;
      })}
    </g>
  );
};

// ---------- Janela da tempestade ----------

const WindowStorm: React.FC<{ idPrefix: string; showAntenna: boolean }> = ({ idPrefix, showAntenna }) => {
  const frame = useCurrentFrame();
  const wx = 170;
  const ww = 1580;
  return (
    <g>
      <MetalPanels x={0} y={0} w={W} h={H} cols={8} rows={4} />
      <MarsWindow
        x={wx}
        y={110}
        w={ww}
        h={700}
        rx={40}
        mood="storm"
        bars={[wx + ww / 3, wx + (2 * ww) / 3]}
        antenna={showAntenna ? { ax: 0.35, aw: 0.31 } : undefined}
        idPrefix={`${idPrefix}-storm`}
      />
      <rect
        x={wx}
        y={110}
        width={ww}
        height={700}
        rx={40}
        fill="#3a1408"
        opacity={0.08 + (Math.sin(frame * 0.3) + 1) * 0.04}
      />
      <rect x={-10} y={900} width={W + 20} height={190} fill={FLOOR} {...outlineProps} />
      <rect x={130} y={838} width={1660} height={40} rx={8} fill="#5b6472" {...outlineProps} />
    </g>
  );
};

// ---------- Cenários Verticais 9:16 (1080x1920 tela cheia) ----------

const ControlRoomVertical: React.FC<{
  idPrefix: string;
  showAntenna: boolean;
  alertMode: boolean;
}> = ({ idPrefix, showAntenna, alertMode }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05);
  const buttonColors = ["#ff5252", "#ffd740", "#69f0ae", "#40c4ff"];
  const offlineOn = Math.floor(frame / 15) % 2 === 0;
  const hazardId = `${idPrefix}-vhazard`;
  const gGreen = `${idPrefix}-vg-green`;
  const gRed = `${idPrefix}-vg-red`;
  const gAmber = `${idPrefix}-vg-amber`;

  const M1 = { x: 48, y: 975, w: 310, h: 175 };
  const M3 = { x: 385, y: 975, w: 310, h: 175 };
  const M2 = { x: 722, y: 975, w: 310, h: 175 };

  const graphPts = new Array(21)
    .fill(0)
    .map((_, i) => {
      const gx = M3.x + 26 + i * ((M3.w - 52) / 20);
      const gy =
        M3.y + 114 -
        (Math.sin(i * 0.65 + frame * 0.18) * 16 +
          Math.sin(i * 1.6 + frame * 0.33) * 9);
      return `${gx},${gy}`;
    })
    .join(" ");

  return (
    <g>
      <defs>
        <pattern id={hazardId} width={36} height={36} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={36} fill="#ffd400" />
          <rect x={18} width={18} height={36} fill="#1a1a1a" />
        </pattern>
        {[
          [gGreen, "#39ff88"],
          [gRed, "#ff3b30"],
          [gAmber, "#ffb300"],
        ].map(([id, c]) => (
          <radialGradient key={id} id={id}>
            <stop offset="0%" stopColor={c} stopOpacity={0.32} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>

      {/* Parede metálica de fundo */}
      <MetalPanels x={0} y={180} w={VW} h={1240} cols={4} rows={5} />

      {/* Tubulações laterais e superiores */}
      <Pipe x={14} y={160} w={26} h={1260} />
      <Pipe x={VW - 40} y={160} w={26} h={1260} />
      <Pipe x={0} y={196} w={VW} h={24} color="#5d6b7a" />
      <Pipe x={0} y={244} w={VW} h={18} color="#8d6e63" />

      {/* Janela panorâmica reforçada no meio-topo */}
      <PanoramicWindow
        x={90}
        y={370}
        w={900}
        h={500}
        showAntenna={showAntenna}
        idPrefix={`${idPrefix}-vwin`}
      />

      {/* Cabos pendurados no teto */}
      <HangingCable d={`M80 175 Q 240 ${310 + sway * 7} 400 175`} color="#2f3540" />
      <HangingCable d={`M680 175 Q 840 ${320 + sway * 7} 1000 175`} color="#b23a3a" />
      <HangingCable d={`M180 175 Q 340 ${270 + sway * 5} 500 175`} color="#3a5a8c" />

      {/* Teto reforçado */}
      <rect x={-10} y={-10} width={VW + 20} height={190} fill={CEILING} {...outlineProps} />
      {[210, 870].map((lx) => (
        <rect
          key={lx}
          x={lx - 130}
          y={76}
          width={260}
          height={28}
          rx={8}
          fill={alertMode ? "#4a3f36" : "#fff2c4"}
          {...outlineProps}
        />
      ))}

      {/* 3 Monitores ativos */}
      <Monitor {...M1} screen="#062b1a" glowId={gGreen}>
        <text x={M1.x + 28} y={M1.y + 72} fontFamily={MONO} fontWeight={900} fontSize={40} fill="#39ff88">
          O₂: 100%
        </text>
        <rect x={M1.x + 28} y={M1.y + 98} width={M1.w - 56} height={36} rx={4} fill="none" stroke="#39ff88" strokeWidth={4} />
        <rect x={M1.x + 36} y={M1.y + 106} width={M1.w - 72} height={20} rx={2} fill="#39ff88" />
      </Monitor>

      <Monitor {...M3} screen="#2a1a04" glowId={gAmber}>
        <text x={M3.x + 24} y={M3.y + 48} fontFamily={MONO} fontWeight={900} fontSize={21} fill="#ffb300">
          TEMPESTADE / RAD
        </text>
        <line x1={M3.x + 26} y1={M3.y + 114} x2={M3.x + M3.w - 26} y2={M3.y + 114} stroke="#ffb300" strokeWidth={2} opacity={0.35} />
        <polyline points={graphPts} fill="none" stroke="#ffb300" strokeWidth={4} strokeLinejoin="round" />
      </Monitor>

      <Monitor {...M2} screen="#2a0707" glowId={gRed}>
        <text x={M2.x + 24} y={M2.y + 66} fontFamily={MONO} fontWeight={900} fontSize={28} fill="#ff8a80">
          SINAL:
        </text>
        <text
          x={M2.x + 24}
          y={M2.y + 122}
          fontFamily={MONO}
          fontWeight={900}
          fontSize={40}
          fill={offlineOn ? "#ff3b30" : "#5a1512"}
        >
          OFFLINE
        </text>
      </Monitor>

      {/* Bancada do console inclinada */}
      <polygon points={`24,1190 ${VW - 24},1190 ${VW},1310 0,1310`} fill="#5b6472" {...outlineProps} />
      <rect x={-10} y={1310} width={VW + 20} height={120} fill="#3b414b" {...outlineProps} />
      <rect x={-10} y={1310} width={VW + 20} height={18} fill={`url(#${hazardId})`} {...outlineProps} strokeWidth={3} />
      {new Array(12).fill(0).map((_, i) => {
        const bx = 95 + i * 76;
        const on = Math.floor((frame + i * 7) / 12) % 3 !== 0;
        return (
          <rect
            key={i}
            x={bx}
            y={1226}
            width={44}
            height={22}
            rx={6}
            fill={on ? buttonColors[i % 4] : "#2f343c"}
            {...outlineProps}
            strokeWidth={3}
          />
        );
      })}

      {/* Piso metálico da base (terço inferior) */}
      <rect x={-10} y={1430} width={VW + 20} height={500} fill={FLOOR} {...outlineProps} />
      {[1530, 1660, 1800].map((ly) => (
        <line key={ly} x1={0} y1={ly} x2={VW} y2={ly} stroke="#383d46" strokeWidth={5} />
      ))}
    </g>
  );
};

const CorridorVertical: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const clipId = `${idPrefix}-vport`;
  const leftAt = (t: number) => ({ x: 250 * t, top: 520 * t, bottom: VH - 620 * t });
  const rightAt = (t: number) => ({ x: VW - 250 * t, top: 520 * t, bottom: VH - 620 * t });
  const panelTs = [0.25, 0.5, 0.75];

  return (
    <g>
      {/* Teto em perspectiva */}
      <polygon points={`0,0 ${VW},0 830,520 250,520`} fill={CEILING} {...outlineProps} />
      {[
        [0.12, 0.24],
        [0.36, 0.46],
        [0.6, 0.68],
        [0.8, 0.86],
      ].map(([t1, t2], i) => {
        const hw = (t: number) => (540 - 250 * t) * 0.24;
        const yy = (t: number) => 520 * t;
        return (
          <polygon
            key={i}
            points={`${540 - hw(t1)},${yy(t1)} ${540 + hw(t1)},${yy(t1)} ${540 + hw(t2)},${yy(t2)} ${540 - hw(t2)},${yy(t2)}`}
            fill="#fff3c9"
            {...outlineProps}
          />
        );
      })}

      {/* Piso metálico em perspectiva (terço inferior amplo) */}
      <polygon points={`0,${VH} ${VW},${VH} 830,1300 250,1300`} fill={FLOOR} {...outlineProps} />
      {[0.18, 0.42, 0.66, 0.85].map((t) => {
        const y = 1300 + 620 * t;
        const hw = 290 + 250 * t;
        return <line key={t} x1={540 - hw} y1={y} x2={540 + hw} y2={y} stroke="#383d46" strokeWidth={5} />;
      })}
      <line x1={340} y1={1300} x2={150} y2={VH} stroke="#c9a227" strokeWidth={10} />
      <line x1={740} y1={1300} x2={930} y2={VH} stroke="#c9a227" strokeWidth={10} />

      {/* Parede esquerda */}
      <polygon points={`0,0 250,520 250,1300 0,${VH}`} fill={PANEL_A} {...outlineProps} />
      {panelTs.map((t) => {
        const p = leftAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={`0,1520 250,1150 250,1215 0,1620`} fill="#c9a227" {...outlineProps} />

      {/* Parede direita */}
      <polygon points={`${VW},0 830,520 830,1300 ${VW},${VH}`} fill={PANEL_B} {...outlineProps} />
      {panelTs.map((t) => {
        const p = rightAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={`${VW},1520 830,1150 830,1215 ${VW},1620`} fill="#c9a227" {...outlineProps} />

      {/* Canos laterais */}
      <line x1={0} y1={240} x2={250} y2={620} stroke={OUTLINE} strokeWidth={36} />
      <line x1={0} y1={240} x2={250} y2={620} stroke="#7b8594" strokeWidth={26} />
      <line x1={VW} y1={290} x2={830} y2={640} stroke={OUTLINE} strokeWidth={36} />
      <line x1={VW} y1={290} x2={830} y2={640} stroke="#8d6e63" strokeWidth={26} />

      {/* Parede do fundo com escotilha */}
      <MetalPanels x={250} y={520} w={580} h={780} cols={3} rows={3} />
      <defs>
        <clipPath id={clipId}>
          <circle cx={540} cy={830} r={145} />
        </clipPath>
      </defs>
      <circle cx={540} cy={830} r={172} fill={FRAME_DARK} {...outlineProps} />
      <g clipPath={`url(#${clipId})`}>
        <MarsView x={395} y={685} w={290} h={290} mood="dark" seed={`${idPrefix}-vmars`} />
      </g>
      <circle cx={540} cy={830} r={145} fill="none" {...outlineProps} />
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Bolt key={i} cx={540 + Math.cos(a) * 158} cy={830 + Math.sin(a) * 158} />;
      })}
    </g>
  );
};

const WindowStormVertical: React.FC<{ idPrefix: string; showAntenna: boolean }> = ({
  idPrefix,
  showAntenna,
}) => {
  const frame = useCurrentFrame();
  const wx = 70;
  const ww = 940;
  return (
    <g>
      <MetalPanels x={0} y={0} w={VW} h={VH} cols={4} rows={7} />
      {/* Teto + luzes */}
      <rect x={-10} y={-10} width={VW + 20} height={190} fill={CEILING} {...outlineProps} />
      <Pipe x={0} y={196} w={VW} h={24} color="#5d6b7a" />
      {[240, 840].map((lx) => (
        <rect key={lx} x={lx - 130} y={76} width={260} height={28} rx={8} fill="#fff2c4" {...outlineProps} />
      ))}

      {/* Janelão 9:16 mostrando tempestade e antena quebrada */}
      <MarsWindow
        x={wx}
        y={320}
        w={ww}
        h={900}
        rx={38}
        mood="storm"
        bars={[540]}
        antenna={showAntenna ? { ax: 0.3, aw: 0.56 } : undefined}
        idPrefix={`${idPrefix}-vstorm`}
      />
      <rect
        x={wx}
        y={320}
        width={ww}
        height={900}
        rx={38}
        fill="#3a1408"
        opacity={0.08 + (Math.sin(frame * 0.3) + 1) * 0.04}
      />
      {/* Peitoril e piso */}
      <rect x={-10} y={1310} width={VW + 20} height={620} fill={FLOOR} {...outlineProps} />
      <rect x={40} y={1252} width={1000} height={46} rx={8} fill="#5b6472" {...outlineProps} />
      {[1460, 1620, 1780].map((ly) => (
        <line key={ly} x1={0} y1={ly} x2={VW} y2={ly} stroke="#383d46" strokeWidth={5} />
      ))}
    </g>
  );
};

// ---------- Alerta ----------

const LAMP_Y: Record<BackgroundVariant, number> = {
  "control-room": 120,
  corridor: 50,
  "window-storm": 50,
};

/** Pulso vermelho, feixe da luz de emergência e vinheta (grupo SVG). */
const AlertLightingShapes: React.FC<{
  variant: BackgroundVariant;
  idPrefix: string;
  layout?: BackgroundLayout;
}> = ({ variant, idPrefix, layout = "landscape" }) => {
  const frame = useCurrentFrame();
  const pulse = pulseAt(frame);
  const beamId = `${idPrefix}-beam`;
  const vigId = `${idPrefix}-vig`;
  const cw = layout === "vertical" ? VW : W;
  const ch = layout === "vertical" ? VH : H;
  const cx = cw / 2;
  const ly = layout === "vertical" ? 180 : LAMP_Y[variant];
  const spread = layout === "vertical" ? 640 : 760;

  return (
    <g>
      <defs>
        <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff2a1a" stopOpacity={0} />
          <stop offset="14%" stopColor="#ff2a1a" stopOpacity={0.65} />
          <stop offset="100%" stopColor="#ff2a1a" stopOpacity={0.05} />
        </linearGradient>
        <radialGradient id={vigId} cx="50%" cy="50%" r="75%">
          <stop offset="50%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.75} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={cw} height={ch} fill="#05070a" opacity={0.15} />
      {/* feixe vermelho sobre console e personagens */}
      <polygon
        points={`${cx - 30},${ly} ${cx + 30},${ly} ${cx + spread},${ch} ${cx - spread},${ch}`}
        fill={`url(#${beamId})`}
        opacity={0.15 + pulse * 0.55}
      />
      <rect x={0} y={0} width={cw} height={ch} fill="#ff1a1a" opacity={0.05 + pulse * 0.2} />
      <rect x={0} y={0} width={cw} height={ch} fill={`url(#${vigId})`} />
    </g>
  );
};

/** Camada de alerta para ficar POR CIMA dos personagens (use com separateAlertLayer). */
export const AlertLighting: React.FC<{
  variant: BackgroundVariant;
  active?: boolean;
  layout?: BackgroundLayout;
}> = ({ variant, active = true, layout = "landscape" }) => {
  const idPrefix = useSvgId("alert");
  if (!active) {
    return null;
  }
  const cw = layout === "vertical" ? VW : W;
  const ch = layout === "vertical" ? VH : H;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${cw} ${ch}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <AlertLightingShapes variant={variant} idPrefix={idPrefix} layout={layout} />
      </svg>
    </AbsoluteFill>
  );
};

/** Sirene simples no topo (corredor e janela). */
const Siren: React.FC<{ cx?: number }> = ({ cx = 960 }) => {
  const frame = useCurrentFrame();
  const pulse = pulseAt(frame);
  return (
    <g transform={`translate(${cx - 960} 0)`}>
      <rect x={900} y={-6} width={120} height={30} rx={6} fill={CEILING} {...outlineProps} />
      <path
        d="M915 24 A 45 45 0 0 0 1005 24 Z"
        fill={interpolateColors(pulse, [0, 1], ["#7a1512", "#ff4136"])}
        {...outlineProps}
      />
      <path
        d="M932 32 A 22 22 0 0 0 950 54"
        fill="none"
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.4 + pulse * 0.5}
      />
    </g>
  );
};

// ---------- Componente principal ----------

export const BackgroundBase: React.FC<BackgroundBaseProps> = ({
  variant,
  alertMode = false,
  showAntenna = true,
  separateAlertLayer = false,
  layout = "landscape",
}) => {
  const idPrefix = useSvgId("bg");
  const isVertical = layout === "vertical";
  const cw = isVertical ? VW : W;
  const ch = isVertical ? VH : H;

  return (
    <AbsoluteFill>
      <svg
        viewBox={`0 0 ${cw} ${ch}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        {isVertical ? (
          <>
            {variant === "control-room" && (
              <ControlRoomVertical idPrefix={idPrefix} showAntenna={showAntenna} alertMode={alertMode} />
            )}
            {variant === "corridor" && <CorridorVertical idPrefix={idPrefix} />}
            {variant === "window-storm" && (
              <WindowStormVertical idPrefix={idPrefix} showAntenna={showAntenna} />
            )}
          </>
        ) : (
          <>
            {variant === "control-room" && (
              <ControlRoom idPrefix={idPrefix} showAntenna={showAntenna} alertMode={alertMode} />
            )}
            {variant === "corridor" && <Corridor idPrefix={idPrefix} />}
            {variant === "window-storm" && <WindowStorm idPrefix={idPrefix} showAntenna={showAntenna} />}
          </>
        )}

        {/* Escurece o ambiente no alerta */}
        {alertMode && <rect x={0} y={0} width={cw} height={ch} fill="#05070a" opacity={0.45} />}

        {variant === "control-room" ? (
          <g transform={isVertical ? "translate(-420 92)" : undefined}>
            <EmergencyLamp lit={alertMode} idPrefix={idPrefix} />
          </g>
        ) : (
          alertMode && <Siren cx={cw / 2} />
        )}

        {alertMode && !separateAlertLayer && (
          <AlertLightingShapes variant={variant} idPrefix={idPrefix} layout={layout} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
