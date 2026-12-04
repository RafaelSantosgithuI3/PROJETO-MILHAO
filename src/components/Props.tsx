import React from "react";
import { random, useCurrentFrame } from "remotion";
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

// ---------- Antena parabólica quebrada ----------

type Seg = [number, number, number, number];

/** Treliça metálica: desenha todos os contornos primeiro e depois o metal. */
const Truss: React.FC<{ segs: Seg[]; width?: number; color?: string }> = ({
  segs,
  width = 7,
  color = "#8a95a3",
}) => (
  <g strokeLinecap="round">
    {segs.map(([x1, y1, x2, y2], i) => (
      <line key={`o${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUTLINE} strokeWidth={width + 7} />
    ))}
    {segs.map(([x1, y1, x2, y2], i) => (
      <line key={`f${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} />
    ))}
  </g>
);

const legX = (y: number, side: -1 | 1) => 200 + side * (50 - ((280 - y) / 140) * 32);

// Parte de baixo, ainda em pé (base em y=280, quebra em y≈140)
const LOWER_SEGS: Seg[] = (() => {
  const levels = [280, 245, 210, 175, 146];
  const segs: Seg[] = [
    [legX(280, -1), 280, 182, 140],
    [legX(280, 1), 280, 218, 148],
    [182, 140, 176, 127], // pontas partidas
    [218, 148, 228, 137],
  ];
  levels.slice(1, 4).forEach((y) => segs.push([legX(y, -1), y, legX(y, 1), y]));
  for (let i = 0; i < 3; i++) {
    const ya = levels[i];
    const yb = levels[i + 1];
    segs.push(
      i % 2 === 0
        ? [legX(ya, -1), ya, legX(yb, 1), yb]
        : [legX(ya, 1), ya, legX(yb, -1), yb],
    );
  }
  return segs;
})();

// Parte de cima, tombada (coordenadas locais: quebra em y=0, topo em y=-120)
const UPPER_SEGS: Seg[] = [
  [-18, 0, -11, -118],
  [18, 0, 11, -118],
  [-17, -30, 16, -30],
  [-15, -62, 14, -62],
  [-13, -94, 12, -94],
  [-18, 0, 16, -30],
  [16, -30, -15, -62],
  [-15, -62, 12, -94],
  [-18, 0, -26, 10], // pontas partidas
  [18, 0, 12, 13],
];

const Sparks: React.FC<{ frame: number; x: number; y: number; seed: string; cycle?: number }> = ({
  frame,
  x,
  y,
  seed,
  cycle = 18,
}) => {
  const burst = Math.floor(frame / cycle);
  const t = frame % cycle;
  const life = 6;
  // algumas rajadas "falham", deixando o ritmo irregular
  if (t >= life || random(`${seed}-on-${burst}`) < 0.3) {
    return null;
  }
  const k = 1 - t / life;
  return (
    <g>
      <circle cx={x} cy={y} r={40} fill="#ffe97a" opacity={0.35 * k} />
      {new Array(7).fill(0).map((_, i) => {
        const a = random(`${seed}-a-${burst}-${i}`) * Math.PI * 2;
        const len = 14 + random(`${seed}-l-${burst}-${i}`) * 26;
        const r0 = 6 + t * 4;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * r0}
            y1={y + Math.sin(a) * r0}
            x2={x + Math.cos(a) * (r0 + len * k)}
            y2={y + Math.sin(a) * (r0 + len * k)}
            stroke={i % 2 === 0 ? "#ffe600" : "#4fc3f7"}
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })}
      <polygon
        points={[0, 1, 2, 3, 4, 5, 6, 7]
          .map((i) => {
            const r = (i % 2 === 0 ? 16 : 6) * (0.6 + k * 0.4);
            const a = (i / 8) * Math.PI * 2 + burst;
            return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
          })
          .join(" ")}
        fill="#fff8b0"
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </g>
  );
};

/**
 * Antena como grupo SVG (coordenadas 0..400 x 0..300, chão em y≈290).
 * Use dentro de outro <svg> (ex.: na paisagem da janela).
 */
export const BrokenAntennaGraphic: React.FC<{ seed?: string }> = ({ seed = "antenna" }) => {
  const frame = useCurrentFrame();
  const wind = Math.sin(frame * 0.25);
  const beaconOn = Math.floor(frame / 20) % 2 === 0;
  const wireColors = ["#ff5252", "#ffd740", "#40c4ff"];

  return (
    <g>
      {/* Escombros no chão */}
      <polygon points="250,290 268,276 282,290" fill="#6b7480" {...outlineProps} strokeWidth={3} />
      <polygon points="96,290 108,280 122,290" fill="#6b7480" {...outlineProps} strokeWidth={3} />

      {/* Base */}
      <rect x={128} y={286} width={144} height={12} rx={3} fill="#4a525d" {...outlineProps} />
      <rect x={140} y={272} width={120} height={18} rx={4} fill="#6b7480" {...outlineProps} />

      {/* Torre em pé (partida) */}
      <Truss segs={LOWER_SEGS} />

      {/* Parte de cima tombada, pendurada na quebra */}
      <g transform="translate(205 148) rotate(118)">
        <Truss segs={UPPER_SEGS} />
        {/* Prato entortado */}
        <g transform="translate(0 -128) rotate(-16)">
          <path
            d="M-62 -6 Q -22 -26 8 -18 Q 40 -24 62 -6 Q 30 4 0 2 Q -30 4 -62 -6 Z"
            fill="#e9eef2"
            {...outlineProps}
          />
          <path
            d="M-62 -6 L -34 18 L -10 22 L 4 12 L 20 24 L 44 14 L 62 -6 Q 30 4 0 2 Q -30 4 -62 -6 Z"
            fill="#b8c2cc"
            {...outlineProps}
          />
          {/* braço do receptor, dobrado */}
          <polyline points="0,0 8,-30 30,-40" fill="none" {...outlineProps} strokeWidth={5} />
          <rect x={26} y={-50} width={14} height={14} rx={3} fill="#ffd740" {...outlineProps} strokeWidth={3} />
        </g>
        {/* Luz de aviso piscando */}
        <circle cx={0} cy={-108} r={7} fill={beaconOn ? "#ff3b30" : "#5a1512"} {...outlineProps} strokeWidth={3} />
        {beaconOn && <circle cx={0} cy={-108} r={16} fill="#ff3b30" opacity={0.35} />}
      </g>

      {/* Fios soltos balançando com o vento */}
      {wireColors.map((c, i) => {
        const sway = wind * (10 + i * 5) + Math.sin(frame * 0.25 + i * 1.3) * 3;
        const sx = 192 + i * 9;
        const d = `M${sx} 146 Q ${sx + 4 + sway * 0.5} 182 ${sx - 6 + sway} ${212 + i * 12}`;
        return (
          <g key={c} fill="none" strokeLinecap="round">
            <path d={d} stroke={OUTLINE} strokeWidth={8} />
            <path d={d} stroke={c} strokeWidth={4} />
          </g>
        );
      })}

      {/* Faíscas na parte quebrada e na ponta de um fio */}
      <Sparks frame={frame} x={200} y={144} seed={`${seed}-a`} />
      <Sparks
        frame={frame + 9}
        x={201 + wind * 15}
        y={226}
        seed={`${seed}-b`}
        cycle={23}
      />
    </g>
  );
};

/** Antena quebrada como SVG independente. */
export const BrokenAntenna: React.FC<BaseProps> = ({ size = 300, style }) => (
  <svg
    viewBox="0 0 400 300"
    width={(size * 400) / 300}
    height={size}
    style={{ overflow: "visible", ...style }}
  >
    <BrokenAntennaGraphic />
  </svg>
);

// ---------- Pegadas de poeira de ferro ----------

export const DustFootprints: React.FC<BaseProps> = ({ size = 140, style }) => {
  const width = (size * 380) / 140;
  const prints: { x: number; y: number; rot: number }[] = [
    { x: 45, y: 86, rot: -8 },
    { x: 140, y: 50, rot: 6 },
    { x: 235, y: 90, rot: -5 },
    { x: 325, y: 54, rot: 7 },
  ];
  return (
    <svg
      viewBox="0 0 380 140"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {prints.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
          {/* Sola */}
          <ellipse cx={12} cy={0} rx={28} ry={15} fill="#8a3214" {...outlineProps} strokeWidth={3} />
          {/* Salto */}
          <rect x={-32} y={-11} width={18} height={22} rx={6} fill="#6e240c" {...outlineProps} strokeWidth={3} />
          {/* Ranhuras da bota */}
          <line x1={2} y1={-9} x2={2} y2={9} stroke="#521908" strokeWidth={3} strokeLinecap="round" />
          <line x1={14} y1={-10} x2={14} y2={10} stroke="#521908" strokeWidth={3} strokeLinecap="round" />
          <line x1={26} y1={-8} x2={26} y2={8} stroke="#521908" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
};

// ---------- Tablet da câmera de segurança ----------

export const SecurityTablet: React.FC<
  BaseProps & { mode?: "silhouette" | "zoom"; timestamp?: string }
> = ({ mode = "silhouette", timestamp = "04:00", size = 340, style }) => {
  const frame = useCurrentFrame();
  const width = (size * 440) / 340;
  const recOn = Math.floor(frame / 12) % 2 === 0;
  const wave = Math.sin(frame * 0.3) * 16;

  return (
    <svg
      viewBox="0 0 440 340"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {/* Corpo do tablet */}
      <rect x={10} y={10} width={420} height={320} rx={24} fill="#374151" {...outlineProps} />
      {/* Tela */}
      <rect x={34} y={32} width={352} height={276} rx={12} fill="#2b1210" {...outlineProps} />
      {/* Botão lateral */}
      <circle cx={408} cy={170} r={10} fill="#9ca3af" {...outlineProps} strokeWidth={3} />

      {/* Conteúdo da câmera */}
      {mode === "silhouette" ? (
        <g>
          {/* Tempestade ao fundo */}
          <rect x={38} y={36} width={344} height={268} rx={10} fill="#6b2418" />
          <polygon points="38,240 120,185 210,215 310,175 382,225 382,304 38,304" fill="#47160f" />
          {/* Poeira passando */}
          {[0, 1, 2, 3, 4].map((i) => {
            const px = 45 + ((frame * (6 + i * 2) + i * 75) % 320);
            const py = 80 + i * 44;
            return (
              <ellipse key={i} cx={px} cy={py} rx={22} ry={5} fill="#e08a55" opacity={0.45} />
            );
          })}
          {/* Silhueta parada sem capacete acenando */}
          <g transform="translate(210 155)">
            {/* Braço acenando */}
            <g transform={`rotate(${-130 + wave} 26 24)`}>
              <rect x={18} y={16} width={18} height={54} rx={9} fill="#1f1a24" {...outlineProps} strokeWidth={3.5} />
            </g>
            {/* Outro braço */}
            <rect x={-36} y={24} width={18} height={52} rx={9} fill="#1f1a24" {...outlineProps} strokeWidth={3.5} />
            {/* Tronco */}
            <rect x={-26} y={18} width={52} height={74} rx={16} fill="#1f1a24" {...outlineProps} strokeWidth={3.5} />
            {/* Cabeça sem capacete */}
            <ellipse cx={0} cy={-16} rx={26} ry={30} fill="#1f1a24" {...outlineProps} strokeWidth={3.5} />
            {/* Dois pontinhos claros nos olhos (sinistro) */}
            <circle cx={-9} cy={-16} r={3} fill="#fde68a" />
            <circle cx={9} cy={-16} r={3} fill="#fde68a" />
          </g>
        </g>
      ) : (
        <g>
          {/* Zoom no rosto do narrador sorrindo + caneca branca da Helena */}
          <rect x={38} y={36} width={344} height={268} rx={10} fill="#5e1f14" />
          <g transform="translate(195 162)">
            {/* Tronco laranja */}
            <rect x={-62} y={56} width={124} height={90} rx={28} fill="#f28c28" {...outlineProps} />
            <ellipse cx={0} cy={60} rx={42} ry={12} fill="#b0bec5" {...outlineProps} />
            {/* Cabeça */}
            <ellipse cx={0} cy={-6} rx={58} ry={66} fill="#f6c8a0" {...outlineProps} />
            {/* Cabelo curto do narrador */}
            <path
              d="M-56 -22 C -58 -68, -28 -76, 0 -76 C 28 -76, 58 -68, 56 -22 C 40 -42, 18 -48, 0 -42 C -18 -48, -40 -42, -56 -22 Z"
              fill="#3b2a20"
              {...outlineProps}
            />
            {/* Olhos + sorriso largo inquietante */}
            <circle cx={-20} cy={0} r={7} fill={OUTLINE} />
            <circle cx={20} cy={0} r={7} fill={OUTLINE} />
            <path d="M-32 -22 Q-20 -29 -8 -22" fill="none" {...outlineProps} />
            <path d="M8 -22 Q20 -29 32 -22" fill="none" {...outlineProps} />
            <path
              d="M-24 22 Q0 46 24 22 Z"
              fill="#ffffff"
              {...outlineProps}
              strokeWidth={3.5}
            />
            {/* Caneca branca da Helena */}
            <g transform="translate(56 42)">
              <path d="M46 16 C 64 16, 64 46, 46 46" fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
              <path d="M46 16 C 64 16, 64 46, 46 46" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />
              <rect x={0} y={6} width={50} height={54} rx={8} fill="#ffffff" {...outlineProps} strokeWidth={3.5} />
              <ellipse cx={25} cy={6} rx={25} ry={6} fill="#5d3a1a" {...outlineProps} strokeWidth={3} />
            </g>
          </g>
        </g>
      )}

      {/* Scanlines sutis */}
      {[76, 126, 176, 226, 276].map((y) => (
        <line key={y} x1={38} y1={y} x2={382} y2={y} stroke="#ffffff" strokeWidth={2} opacity={0.07} />
      ))}

      {/* HUD da câmera */}
      <circle cx={60} cy={58} r={8} fill={recOn ? "#ff3b30" : "#5a1512"} />
      <text x={76} y={65} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={22} fill="#ffffff">
        REC · CAM-EXT
      </text>
      <text x={294} y={65} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={22} fill="#ffd740">
        {timestamp}
      </text>
      {mode === "zoom" && (
        <text x={52} y={292} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={20} fill="#69f0ae">
          ZOOM 4.0x
        </text>
      )}
    </svg>
  );
};

// ---------- Monitor Biométrico de Sinais Vitais ----------

export const BiometricMonitor: React.FC<
  BaseProps & { highlightHelena?: boolean }
> = ({ highlightHelena = false, size = 380, style }) => {
  const frame = useCurrentFrame();
  const width = (size * 520) / 380;
  const blink = Math.floor(frame / 10) % 2 === 0;
  const scanX = (frame * 5) % 180;

  // Onda ECG animada (deslocamento horizontal)
  const ecgPoints = (baseY: number, phaseOffset: number) =>
    new Array(19)
      .fill(0)
      .map((_, i) => {
        const px = 290 + i * 10;
        const cycle = (i + Math.floor(frame * 0.4) + phaseOffset) % 9;
        let dy = 0;
        if (cycle === 3) dy = -14;
        else if (cycle === 4) dy = 10;
        else if (cycle === 5) dy = -5;
        return `${px},${baseY + dy}`;
      })
      .join(" ");

  return (
    <svg
      viewBox="0 0 520 380"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {/* Moldura */}
      <rect x={8} y={8} width={504} height={364} rx={20} fill="#262a31" {...outlineProps} />
      {/* Tela escura */}
      <rect x={26} y={26} width={468} height={328} rx={12} fill="#0a1618" {...outlineProps} />

      {/* Cabeçalho */}
      <rect x={30} y={30} width={460} height={44} rx={8} fill="#12272c" />
      <circle cx={54} cy={52} r={8} fill={blink ? "#ff3b30" : "#5a1512"} />
      <text
        x={74}
        y={59}
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={22}
        fill="#a7f3d0"
      >
        BIOMETRIA · KEPLER-9
      </text>
      <text
        x={400}
        y={59}
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={20}
        fill="#ffd740"
      >
        3 SINAIS
      </text>

      {/* Linha 1: Narrador (Interno) */}
      <rect x={42} y={90} width={436} height={74} rx={8} fill="#0d2226" stroke="#1f4d52" strokeWidth={2} />
      <text x={58} y={120} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={20} fill="#69f0ae">
        01. NARRADOR (INT)
      </text>
      <text x={58} y={148} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={22} fill="#39ff88">
        94 BPM · ATIVO
      </text>
      <polyline points={ecgPoints(128, 0)} fill="none" stroke="#39ff88" strokeWidth={4} strokeLinejoin="round" />

      {/* Linha 2: Narrador (Externo) */}
      <rect x={42} y={176} width={436} height={74} rx={8} fill="#1f1a0d" stroke="#6b5218" strokeWidth={2} />
      <text x={58} y={206} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={20} fill="#ffd740">
        02. NARRADOR (EXT)
      </text>
      <text x={58} y={234} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={22} fill="#ffb300">
        94 BPM · FORA
      </text>
      <polyline points={ecgPoints(214, 3)} fill="none" stroke="#ffb300" strokeWidth={4} strokeLinejoin="round" />

      {/* Linha 3: Dra. Helena (0 BPM há 4 dias) */}
      <rect
        x={42}
        y={262}
        width={436}
        height={78}
        rx={8}
        fill={highlightHelena && blink ? "#4a0e0e" : "#260b0b"}
        stroke={highlightHelena ? "#ff3b30" : "#6b1a17"}
        strokeWidth={highlightHelena ? 4 : 2}
      />
      <text x={58} y={292} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={20} fill="#ff8a80">
        03. DRA. HELENA
      </text>
      <text
        x={58}
        y={322}
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={22}
        fill={blink ? "#ff3b30" : "#ff8a80"}
      >
        0 BPM · HÁ 4 DIAS
      </text>
      {/* Linha reta (sem pulso) */}
      <line x1={290} y1={302} x2={468} y2={302} stroke="#ff3b30" strokeWidth={4} strokeLinecap="round" />
      <circle cx={290 + scanX} cy={302} r={5} fill="#ffffff" opacity={0.85} />
    </svg>
  );
};

// ---------- Painel de Senha da Comporta ----------

export const DoorKeypad: React.FC<
  BaseProps & { locked?: boolean }
> = ({ locked = true, size = 220, style }) => {
  const frame = useCurrentFrame();
  const width = (size * 170) / 220;
  const statusColor = locked ? "#22c55e" : "#ef4444";
  const blink = locked ? true : Math.floor(frame / 8) % 2 === 0;

  return (
    <svg
      viewBox="0 0 170 220"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      <rect x={10} y={10} width={150} height={200} rx={16} fill="#374151" {...outlineProps} />
      {/* Visor de status */}
      <rect x={24} y={24} width={122} height={44} rx={8} fill="#0f172a" {...outlineProps} strokeWidth={3.5} />
      {blink && (
        <rect x={28} y={28} width={114} height={36} rx={5} fill={statusColor} opacity={0.22} />
      )}
      <text
        x={85}
        y={53}
        textAnchor="middle"
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={20}
        fill={blink ? statusColor : "#475569"}
      >
        {locked ? "TRANCADA" : "ABERTA"}
      </text>
      {/* LED */}
      <circle cx={38} cy={84} r={7} fill={blink ? statusColor : "#1e293b"} {...outlineProps} strokeWidth={3} />
      <rect x={54} y={78} width={88} height={12} rx={4} fill="#1f2937" />
      {/* Teclado numérico 3x3 */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={28 + c * 40}
            y={104 + r * 30}
            width={32}
            height={22}
            rx={5}
            fill="#cbd5e1"
            {...outlineProps}
            strokeWidth={3}
          />
        )),
      )}
    </svg>
  );
};

// ---------- Painel de Energia / Bateria Caindo ----------

export const BatteryPanel: React.FC<
  BaseProps & { percent: number }
> = ({ percent, size = 300, style }) => {
  const frame = useCurrentFrame();
  const width = (size * 420) / 300;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const critical = clamped <= 20;
  const blink = !critical || Math.floor(frame / 7) % 2 === 0;
  const barColor = critical ? "#ef4444" : "#facc15";
  const filledBars = Math.max(1, Math.round((clamped / 100) * 10));

  return (
    <svg
      viewBox="0 0 420 300"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      <rect x={10} y={10} width={400} height={280} rx={20} fill="#262a31" {...outlineProps} />
      <rect x={28} y={28} width={364} height={244} rx={12} fill="#0f1419" {...outlineProps} />
      {/* Título */}
      <text x={50} y={70} fontFamily="'Courier New', monospace" fontWeight={900} fontSize={24} fill="#94a3b8">
        ENERGIA DA BASE
      </text>
      <circle cx={354} cy={62} r={10} fill={blink ? barColor : "#3f1d1d"} />
      {/* Porcentagem grande */}
      <text
        x={210}
        y={150}
        textAnchor="middle"
        fontFamily="'Arial Black', Arial, sans-serif"
        fontWeight={900}
        fontSize={82}
        fill={blink ? barColor : "#7f1d1d"}
      >
        {clamped}%
      </text>
      {/* Contorno da bateria */}
      <rect x={54} y={176} width={296} height={64} rx={10} fill="#1e293b" stroke={barColor} strokeWidth={4} />
      <rect x={352} y={194} width={16} height={28} rx={4} fill={barColor} />
      {/* Segmentos */}
      {new Array(10).fill(0).map((_, i) => (
        <rect
          key={i}
          x={64 + i * 28}
          y={186}
          width={22}
          height={44}
          rx={4}
          fill={i < filledBars && blink ? barColor : "#111827"}
        />
      ))}
    </svg>
  );
};

// ---------- Relógio Digital ----------

export const DigitalClock: React.FC<
  BaseProps & { time?: string; color?: string }
> = ({ time = "04:00", color = "#ef4444", size = 110, style }) => {
  const frame = useCurrentFrame();
  const width = (size * 260) / 110;
  const colonVisible = Math.floor(frame / 15) % 2 === 0;
  const display = colonVisible ? time : time.replace(":", " ");

  return (
    <svg
      viewBox="0 0 260 110"
      width={width}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      <rect x={8} y={8} width={244} height={94} rx={16} fill="#1f2329" {...outlineProps} />
      <rect x={22} y={22} width={216} height={66} rx={10} fill="#090d11" {...outlineProps} strokeWidth={3} />
      <text
        x={130}
        y={74}
        textAnchor="middle"
        fontFamily="'Courier New', Consolas, monospace"
        fontWeight={900}
        fontSize={58}
        fill={color}
      >
        {display}
      </text>
    </svg>
  );
};

// ---------- Overlay de Monitor CCTV (1920x1080 ou 1080x1920) ----------

export const CctvOverlay: React.FC<{
  cameraLabel?: string;
  timestamp?: string;
  zoomLabel?: string;
  frozen?: boolean;
  layout?: "landscape" | "vertical";
}> = ({
  cameraLabel = "CAM-01",
  timestamp = "04:00:12",
  zoomLabel,
  frozen = false,
  layout = "landscape",
}) => {
  const frame = useCurrentFrame();
  const f = frozen ? 0 : frame;
  const recOn = frozen || Math.floor(f / 12) % 2 === 0;
  const cw = layout === "vertical" ? 1080 : 1920;
  const ch = layout === "vertical" ? 1920 : 1080;
  const scanCount = layout === "vertical" ? 46 : 27;

  return (
    <svg
      viewBox={`0 0 ${cw} ${ch}`}
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Scanlines */}
      {new Array(scanCount).fill(0).map((_, i) => (
        <line
          key={i}
          x1={44}
          y1={50 + i * 38}
          x2={cw - 44}
          y2={50 + i * 38}
          stroke="#ffffff"
          strokeWidth={2}
          opacity={0.07}
        />
      ))}
      {/* Barra de varredura */}
      <rect
        x={44}
        y={50 + ((f * 11) % (ch - 100))}
        width={cw - 88}
        height={26}
        fill="#ffffff"
        opacity={0.05}
      />
      {/* Chuvisco / ruído animado */}
      {new Array(36).fill(0).map((_, i) => {
        const seed = Math.floor(f / 2);
        const nx = 54 + random(`cctv-x-${seed}-${i}`) * (cw - 140);
        const ny = 60 + random(`cctv-y-${seed}-${i}`) * (ch - 120);
        const nw = 10 + random(`cctv-w-${seed}-${i}`) * 46;
        return (
          <rect
            key={i}
            x={nx}
            y={ny}
            width={nw}
            height={4}
            fill="#ffffff"
            opacity={0.14}
          />
        );
      })}
      {/* Cantoneiras do visor */}
      <g fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.75}>
        <polyline points={`90,150 90,90 150,90`} />
        <polyline points={`${cw - 90},150 ${cw - 90},90 ${cw - 150},90`} />
        <polyline points={`90,${ch - 150} 90,${ch - 90} 150,${ch - 90}`} />
        <polyline points={`${cw - 90},${ch - 150} ${cw - 90},${ch - 90} ${cw - 150},${ch - 90}`} />
      </g>
      {/* HUD superior esquerdo: CAM-01 • REC */}
      <circle cx={135} cy={142} r={14} fill={recOn ? "#ef4444" : "#5a1512"} />
      <text
        x={166}
        y={155}
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={40}
        fill="#ffffff"
      >
        {cameraLabel} • REC
      </text>
      {/* HUD superior direito: horário */}
      <text
        x={cw - 110}
        y={155}
        textAnchor="end"
        fontFamily="'Courier New', monospace"
        fontWeight={900}
        fontSize={38}
        fill="#facc15"
      >
        {timestamp}
      </text>
      {/* HUD ZOOM 4X */}
      {zoomLabel && (
        <g>
          <rect
            x={110}
            y={layout === "vertical" ? 210 : ch - 194}
            width={260}
            height={62}
            rx={10}
            fill="#000000"
            opacity={0.68}
            stroke="#22c55e"
            strokeWidth={4}
          />
          <text
            x={240}
            y={layout === "vertical" ? 254 : ch - 150}
            textAnchor="middle"
            fontFamily="'Courier New', monospace"
            fontWeight={900}
            fontSize={38}
            fill="#4ade80"
          >
            {zoomLabel}
          </text>
        </g>
      )}
      {/* Moldura externa do monitor CCTV */}
      <rect x={0} y={0} width={cw} height={ch} fill="none" stroke="#181c22" strokeWidth={72} />
      <rect x={36} y={36} width={cw - 72} height={ch - 72} rx={22} fill="none" {...outlineProps} strokeWidth={8} />
    </svg>
  );
};

// ---------- Rachadura SVG no Visor ----------

export const VisorCrack: React.FC<{
  progress?: number;
  layout?: "landscape" | "vertical";
}> = ({ progress = 1, layout = "landscape" }) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0) return null;
  const dash = 1800;
  const offset = dash * (1 - p);
  const isV = layout === "vertical";
  const cw = isV ? 1080 : 1920;
  const ch = isV ? 1920 : 1080;

  const lines = isV
    ? [
        "720,160 610,480 680,760 520,1040 600,1420 460,1820",
        "610,480 340,560 150,480",
        "680,760 890,690 1030,780",
        "520,1040 240,1150 90,1080",
        "520,1040 820,1180 990,1120",
      ]
    : [
        "1180,80 1090,260 1160,420 1020,610 1090,820 980,1040",
        "1090,260 880,310 740,260",
        "1160,420 1390,370 1560,430",
        "1020,610 790,690 640,650",
        "1020,610 1280,710 1440,680",
      ];

  return (
    <svg
      viewBox={`0 0 ${cw} ${ch}`}
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <g
        fill="none"
        stroke={OUTLINE}
        strokeWidth={13}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        strokeDashoffset={offset}
        opacity={0.78}
      >
        {lines.map((pts, i) => (
          <polyline key={`o-${i}`} points={pts} />
        ))}
      </g>
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        strokeDashoffset={offset}
        opacity={0.96}
      >
        {lines.map((pts, i) => (
          <polyline key={`w-${i}`} points={pts} />
        ))}
      </g>
    </svg>
  );
};
