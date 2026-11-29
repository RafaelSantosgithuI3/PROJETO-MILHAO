import React from "react";
import { AbsoluteFill, interpolateColors, random, useCurrentFrame } from "remotion";
import { OUTLINE, outlineProps, useSvgId } from "./style";

export type BackgroundVariant = "control-room" | "corridor" | "window-storm";

export type BackgroundBaseProps = {
  variant: BackgroundVariant;
  alertMode?: boolean;
};

const W = 1920;
const H = 1080;

const FRAME_DARK = "#262a31";
const CEILING = "#2a2e35";
const FLOOR = "#2c3038";
const PANEL_A = "#3e4551";
const PANEL_B = "#464e5b";
const RIVET = "#2a2f37";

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

/** Paisagem marciana com poeira vermelha se movendo. */
const MarsView: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  storm?: boolean;
  seed: string;
}> = ({ x, y, w, h, storm = false, seed }) => {
  const frame = useCurrentFrame();
  const sky = storm ? "#a9461f" : "#f0a86b";
  const far = storm ? "#8f3a1a" : "#d27643";
  const near = storm ? "#7a2f15" : "#b04a22";
  const ground = storm ? "#5e2210" : "#8a3214";
  const dust = storm ? "#e08a55" : "#c8603a";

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

  // Partículas de poeira (determinísticas)
  const count = storm ? 70 : 28;
  const travel = w + 200;
  const particles = new Array(count).fill(0).map((_, i) => {
    const r1 = random(`${seed}-x-${i}`);
    const r2 = random(`${seed}-y-${i}`);
    const r3 = random(`${seed}-s-${i}`);
    const r4 = random(`${seed}-z-${i}`);
    const speed = storm ? 10 + r3 * 14 : 1.5 + r3 * 3;
    const px = x - 100 + ((r1 * travel + frame * speed) % travel);
    const py = y + r2 * h + Math.sin(frame * 0.05 + i) * (storm ? 12 : 5);
    const s = storm ? 8 + r4 * 22 : 4 + r4 * 10;
    return (
      <ellipse
        key={i}
        cx={px}
        cy={py}
        rx={s}
        ry={s * 0.35}
        fill={dust}
        opacity={0.35 + r4 * 0.4}
      />
    );
  });

  // Nuvens de poeira (blobs chapados)
  const cloudCount = storm ? 6 : 3;
  const cloudTravel = w + 600;
  const clouds = new Array(cloudCount).fill(0).map((_, i) => {
    const r1 = random(`${seed}-cx-${i}`);
    const r2 = random(`${seed}-cy-${i}`);
    const speed = storm ? 5 + r2 * 4 : 0.6 + r2 * 0.6;
    const cx = x - 300 + ((r1 * cloudTravel + frame * speed) % cloudTravel);
    const cy = y + h * (storm ? 0.15 + r2 * 0.7 : 0.15 + r2 * 0.35);
    const sc = storm ? 1.4 : 1;
    return (
      <g
        key={i}
        transform={`translate(${cx} ${cy}) scale(${sc})`}
        fill={storm ? "#c45a2c" : "#f3b483"}
        opacity={storm ? 0.55 : 0.7}
      >
        <circle cx={0} cy={0} r={50} />
        <circle cx={55} cy={-15} r={60} />
        <circle cx={115} cy={5} r={45} />
        <rect x={0} y={0} width={115} height={50} />
      </g>
    );
  });

  // Rajadas de vento (só tempestade)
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

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={sky} />
      <circle
        cx={x + w * 0.78}
        cy={y + h * 0.22}
        r={h * 0.08}
        fill="#fde2b8"
        opacity={storm ? 0.25 : 1}
      />
      {clouds.slice(0, Math.ceil(cloudCount / 2))}
      <polygon points={farPts} fill={far} />
      <polygon points={nearPts} fill={near} />
      <rect x={x} y={y + h * 0.82} width={w} height={h * 0.18} fill={ground} />
      {clouds.slice(Math.ceil(cloudCount / 2))}
      {particles}
      {streaks}
      {storm && (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill="#c4683a"
          opacity={0.22 + Math.sin(frame * 0.1) * 0.08}
        />
      )}
    </g>
  );
};

const Bolt: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <circle cx={cx} cy={cy} r={6} fill="#5b6472" {...outlineProps} strokeWidth={3} />
);

const MarsWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  storm?: boolean;
  bars?: number[];
  idPrefix: string;
}> = ({ x, y, w, h, rx, storm = false, bars = [], idPrefix }) => {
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
        <MarsView x={x} y={y} w={w} h={h} storm={storm} seed={idPrefix} />
        {/* Reflexo do vidro */}
        <polygon
          points={`${x + w * 0.08},${y + h} ${x + w * 0.22},${y} ${x + w * 0.3},${y} ${x + w * 0.16},${y + h}`}
          fill="#ffffff"
          opacity={0.08}
        />
        <polygon
          points={`${x + w * 0.2},${y + h} ${x + w * 0.34},${y} ${x + w * 0.37},${y} ${x + w * 0.23},${y + h}`}
          fill="#ffffff"
          opacity={0.08}
        />
      </g>
      {bars.map((bx) => (
        <rect
          key={bx}
          x={bx - 9}
          y={y}
          width={18}
          height={h}
          fill={FRAME_DARK}
          {...outlineProps}
        />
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

// ---------- Cenários ----------

const ControlRoom: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const frame = useCurrentFrame();
  const sweep = (frame * 4) % 360;
  const buttonColors = ["#ff5252", "#ffd740", "#69f0ae", "#40c4ff"];

  return (
    <g>
      <MetalPanels x={0} y={80} w={W} h={700} cols={8} rows={3} />
      {/* Teto */}
      <rect x={-10} y={-10} width={W + 20} height={90} fill={CEILING} {...outlineProps} />
      {[360, 960, 1560].map((lx) => (
        <rect key={lx} x={lx - 130} y={30} width={260} height={26} rx={8} fill="#fff2c4" {...outlineProps} />
      ))}

      <MarsWindow x={560} y={160} w={800} h={400} rx={36} bars={[960]} idPrefix={`${idPrefix}-win`} />

      {/* Monitor de radar */}
      <rect x={130} y={190} width={320} height={230} rx={14} fill={FRAME_DARK} {...outlineProps} />
      <rect x={150} y={210} width={280} height={190} rx={8} fill="#0e3b3a" {...outlineProps} />
      <circle cx={290} cy={305} r={75} fill="none" stroke="#39d98a" strokeWidth={3} />
      <circle cx={290} cy={305} r={40} fill="none" stroke="#39d98a" strokeWidth={3} opacity={0.6} />
      <line x1={215} y1={305} x2={365} y2={305} stroke="#39d98a" strokeWidth={2} opacity={0.5} />
      <line x1={290} y1={230} x2={290} y2={380} stroke="#39d98a" strokeWidth={2} opacity={0.5} />
      <line
        x1={290}
        y1={305}
        x2={290}
        y2={230}
        stroke="#b9ffd9"
        strokeWidth={4}
        strokeLinecap="round"
        transform={`rotate(${sweep} 290 305)`}
      />
      <circle cx={325} cy={280} r={6} fill="#ff5252" opacity={(Math.sin(frame * 0.3) + 1) / 2} />

      {/* Painel de medidores */}
      <rect x={1470} y={190} width={320} height={230} rx={14} fill={FRAME_DARK} {...outlineProps} />
      {[1540, 1630, 1720].map((gx, i) => (
        <g key={gx}>
          <circle cx={gx} cy={265} r={34} fill="#eceff1" {...outlineProps} />
          <line
            x1={gx}
            y1={265}
            x2={gx}
            y2={240}
            stroke="#e53935"
            strokeWidth={4}
            strokeLinecap="round"
            transform={`rotate(${Math.sin(frame * 0.07 + i * 2) * 50} ${gx} 265)`}
          />
          <circle cx={gx} cy={265} r={4} fill={OUTLINE} />
          <rect x={gx - 18} y={320} width={36} height={80} rx={6} fill="#1d2127" {...outlineProps} strokeWidth={3} />
          <rect
            x={gx - 12}
            y={394 - (30 + (Math.sin(frame * 0.09 + i) + 1) * 25)}
            width={24}
            height={30 + (Math.sin(frame * 0.09 + i) + 1) * 25}
            rx={3}
            fill={buttonColors[i + 1]}
          />
        </g>
      ))}

      {/* Piso */}
      <rect x={-10} y={780} width={W + 20} height={310} fill={FLOOR} {...outlineProps} />
      {[860, 960].map((ly) => (
        <line key={ly} x1={0} y1={ly} x2={W} y2={ly} stroke="#383d46" strokeWidth={4} />
      ))}

      {/* Console */}
      <polygon points="200,830 1720,830 1800,910 120,910" fill="#5b6472" {...outlineProps} />
      <rect x={120} y={910} width={1680} height={190} fill="#3b414b" {...outlineProps} />
      {new Array(18).fill(0).map((_, i) => {
        const bx = 300 + i * 74;
        const on = Math.floor((frame + i * 7) / 12) % 3 !== 0;
        return (
          <rect
            key={i}
            x={bx}
            y={858}
            width={44}
            height={26}
            rx={7}
            fill={on ? buttonColors[i % 4] : "#2f343c"}
            {...outlineProps}
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
};

const Corridor: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const clipId = `${idPrefix}-port`;
  // Paredes em perspectiva: parede do fundo em (660..1260, 300..760)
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
      {/* Teto */}
      <polygon points={`0,0 ${W},0 1260,300 660,300`} fill={CEILING} {...outlineProps} />
      {lights}
      {/* Piso */}
      <polygon points={`0,${H} ${W},${H} 1260,760 660,760`} fill={FLOOR} {...outlineProps} />
      {[0.15, 0.4, 0.6, 0.78].map((t) => {
        const y = 760 + 320 * (1 - t);
        const hw = 300 + 660 * (1 - t);
        return <line key={t} x1={960 - hw} y1={y} x2={960 + hw} y2={y} stroke="#383d46" strokeWidth={4} />;
      })}
      <line x1={760} y1={760} x2={420} y2={H} stroke="#c9a227" strokeWidth={8} />
      <line x1={1160} y1={760} x2={1500} y2={H} stroke="#c9a227" strokeWidth={8} />

      {/* Parede esquerda */}
      <polygon points={`0,0 660,300 660,760 0,${H}`} fill={PANEL_A} {...outlineProps} />
      {panelTs.map((t) => {
        const p = leftAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={band(0.82, 0.88, "l")} fill="#c9a227" {...outlineProps} />
      {/* Parede direita */}
      <polygon points={`${W},0 1260,300 1260,760 ${W},${H}`} fill={PANEL_B} {...outlineProps} />
      {panelTs.map((t) => {
        const p = rightAt(t);
        return <line key={t} x1={p.x} y1={p.top} x2={p.x} y2={p.bottom} {...outlineProps} />;
      })}
      <polygon points={band(0.82, 0.88, "r")} fill="#c9a227" {...outlineProps} />

      {/* Canos */}
      <line x1={0} y1={162} x2={660} y2={369} stroke={OUTLINE} strokeWidth={36} />
      <line x1={0} y1={162} x2={660} y2={369} stroke="#7b8594" strokeWidth={26} />
      <line x1={W} y1={216} x2={1260} y2={392} stroke={OUTLINE} strokeWidth={36} />
      <line x1={W} y1={216} x2={1260} y2={392} stroke="#8d6e63" strokeWidth={26} />

      {/* Parede do fundo com escotilha */}
      <MetalPanels x={660} y={300} w={600} h={460} cols={3} rows={2} />
      <defs>
        <clipPath id={clipId}>
          <circle cx={960} cy={510} r={120} />
        </clipPath>
      </defs>
      <circle cx={960} cy={510} r={145} fill={FRAME_DARK} {...outlineProps} />
      <g clipPath={`url(#${clipId})`}>
        <MarsView x={840} y={390} w={240} h={240} seed={`${idPrefix}-mars`} />
      </g>
      <circle cx={960} cy={510} r={120} fill="none" {...outlineProps} />
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Bolt key={i} cx={960 + Math.cos(a) * 133} cy={510 + Math.sin(a) * 133} />;
      })}
    </g>
  );
};

const WindowStorm: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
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
        storm
        bars={[wx + ww / 3, wx + (2 * ww) / 3]}
        idPrefix={`${idPrefix}-storm`}
      />
      {/* Escurecimento da tempestade no vidro */}
      <rect
        x={wx}
        y={110}
        width={ww}
        height={700}
        rx={40}
        fill="#3a1408"
        opacity={0.1 + (Math.sin(frame * 0.3) + 1) * 0.05}
      />
      {/* Peitoril e piso */}
      <rect x={-10} y={900} width={W + 20} height={190} fill={FLOOR} {...outlineProps} />
      <rect x={130} y={838} width={1660} height={40} rx={8} fill="#5b6472" {...outlineProps} />
    </g>
  );
};

// ---------- Alerta ----------

const AlertOverlay: React.FC<{ idPrefix: string }> = ({ idPrefix }) => {
  const frame = useCurrentFrame();
  const pulse = (Math.sin(frame * 0.2) + 1) / 2;
  const glowId = `${idPrefix}-glow`;
  const vigId = `${idPrefix}-vig`;
  return (
    <g>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#ff2a1a" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#ff2a1a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={vigId} cx="50%" cy="50%" r="75%">
          <stop offset="50%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.75} />
        </radialGradient>
      </defs>
      {/* Escurecimento geral */}
      <rect x={0} y={0} width={W} height={H} fill="#05070a" opacity={0.45} />
      {/* Luz vermelha pulsando */}
      <rect x={0} y={0} width={W} height={H} fill="#ff1a1a" opacity={0.06 + pulse * 0.2} />
      <circle cx={960} cy={40} r={560} fill={`url(#${glowId})`} opacity={pulse} />
      <rect x={0} y={0} width={W} height={H} fill={`url(#${vigId})`} />
      {/* Sirene */}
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
}) => {
  const idPrefix = useSvgId("bg");
  return (
    <AbsoluteFill>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        {variant === "control-room" && <ControlRoom idPrefix={idPrefix} />}
        {variant === "corridor" && <Corridor idPrefix={idPrefix} />}
        {variant === "window-storm" && <WindowStorm idPrefix={idPrefix} />}
        {alertMode && <AlertOverlay idPrefix={idPrefix} />}
      </svg>
    </AbsoluteFill>
  );
};
