import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Astronaut } from "../components/Astronaut";
import { AlertLighting, BackgroundBase } from "../components/BackgroundBase";
import {
  BatteryPanel,
  CctvOverlay,
  CoffeeMug,
  DigitalClock,
  DoorKeypad,
  DustFootprints,
  VisorCrack,
} from "../components/Props";
import { outlineProps } from "../components/style";
import { alertAt, backgroundAt, beatFrame, isTalkingAt } from "../data/ep1Scenes";
import type { Ep2Scene, Ep2SceneId } from "../data/ep2Scenes";
import {
  Badge,
  clamp,
  faceOf,
  HELENA,
  moveX,
  NARRATOR_SUIT,
  Placed,
  punch,
} from "../episodio1/helpers";

type SceneProps = { scene: Ep2Scene };

// Palco vertical nativo 9:16 (1080x1920) — personagens grandes e próximos da câmera
const VW = 1080;
const VH = 1920;
const CHAR_V = 740;
const FLOOR_V = 1520; // pés acima da área segura das legendas (bottom: 320px)
const CENTER_X_V = VW / 2 - CHAR_V / 3; // ~293

/** Câmera nativa 9:16 (1080x1920). */
const VCamera: React.FC<{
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
  focusX = VW / 2,
  focusY = VH / 2,
  shakeX = 0,
  shakeY = 0,
  children,
}) => {
  const scale = 1 + amount * progress;
  const tx = (VW / 2 - focusX) * progress * 0.5 + shakeX;
  const ty = (VH / 2 - focusY) * progress * 0.5 + shakeY;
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

const SceneBackground: React.FC<{ scene: Ep2Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <BackgroundBase
      variant={backgroundAt(scene, frame, fps)}
      alertMode={alertAt(scene, frame, fps)}
      separateAlertLayer
      layout="vertical"
    />
  );
};

const SceneAlert: React.FC<{ scene: Ep2Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AlertLighting
      variant={backgroundAt(scene, frame, fps)}
      active={alertAt(scene, frame, fps)}
      layout="vertical"
    />
  );
};

// ---------------- Cena 1: Gancho — Frame 0 Explosivo (Pegadas + Ozônio + TRANCADA) ----------------
const SceneGancho: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const footprintsBeat = beatFrame(scene, "footprints", fps);
  const ozoneBeat = beatFrame(scene, "ozone", fps);
  const keypadBeat = beatFrame(scene, "keypad", fps);

  // Movimento imediato já no Frame 0 (sem fade-in, personagem JÁ em cena assustado)
  const initialJolt = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.6 },
  });
  const panY = interpolate(frame, [0, footprintsBeat + 30], [35, -25], clamp);
  const panX = interpolate(frame, [0, durationInFrames], [26, -32], clamp);
  const baseScale = 1.06 + (1 - initialJolt) * 0.08;
  const ozoneAlpha = interpolate(frame, [ozoneBeat - 10, ozoneBeat + 20], [0.25, 0.58], clamp);

  return (
    <AbsoluteFill>
      {/* Zoom no painel verde TRANCADA ao final da cena */}
      <VCamera progress={punch(frame, fps, keypadBeat)} amount={0.38} focusX={860} focusY={780}>
        <AbsoluteFill
          style={{
            transform: `translate(${panX}px, ${panY}px) scale(${baseScale})`,
            transformOrigin: "50% 62%",
            translate: "17.5px 264.2px"
          }}
        >
          <SceneBackground scene={scene} />

          {/* Painel de senha verde TRANCADA na parede do fundo */}
          <div style={{ position: "absolute", left: 760, top: 690 }}>
            <DoorKeypad locked size={250} />
          </div>

          {/* Pegadas de poeira vermelha em destaque no chão do corredor */}
          <Placed x={460} floorY={FLOOR_V + 40} height={165}>
            <DustFootprints size={165} />
          </Placed>
          <Placed x={180} floorY={FLOOR_V + 145} height={140}>
            <DustFootprints size={140} />
          </Placed>

          {/* Narrador JÁ em cena no Frame 0, em destaque e assustado */}
          <Placed x={60} floorY={FLOOR_V} height={CHAR_V}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression="scared"
              isTalking={isTalkingAt(scene, frame, fps)}
              size={CHAR_V}
            />
          </Placed>

          {/* Partículas sutis de névoa / ozônio */}
          <svg
            viewBox={`0 0 ${VW} ${VH}`}
            width="100%"
            height="100%"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {new Array(24).fill(0).map((_, i) => {
              const bx = random(`voz-x-${i}`) * VW;
              const by = 280 + random(`voz-y-${i}`) * 1300;
              const r = 10 + random(`voz-r-${i}`) * 24;
              const px = (bx + frame * (1.2 + (i % 3) * 0.8)) % VW;
              const py = by + Math.sin(frame * 0.06 + i) * 18;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={r}
                  fill="#93c5fd"
                  opacity={ozoneAlpha * (0.28 + (i % 4) * 0.12)}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      </VCamera>

      {/* HUD do topo (visível desde o frame 0, sem fade-in) */}
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 90,
          background: "#facc15",
          color: "#1a1a1a",
          border: "6px solid #1a1a1a",
          borderRadius: 16,
          padding: "10px 28px",
          fontFamily: "'Arial Black', Arial, sans-serif",
          fontWeight: 900,
          fontSize: 44,
          boxShadow: "8px 8px 0 #1a1a1a",
          transform: "rotate(-2deg)",
        }}
      >
        DIA 15 · KEPLER-9
      </div>

      {/* Card de gancho explosivo nos primeiros 1,5s (frame 0..45, sem fade-in) */}
      {frame < 45 && (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 215,
            background: "#ef4444",
            color: "#ffffff",
            border: "6px solid #1a1a1a",
            borderRadius: 16,
            padding: "12px 30px",
            fontFamily: "'Arial Black', Arial, sans-serif",
            fontWeight: 900,
            fontSize: 54,
            boxShadow: "8px 8px 0 #1a1a1a",
            transform: `scale(${0.96 + initialJolt * 0.04}) rotate(1.5deg)`,
          }}
        >
          PEGADAS NO CORREDOR
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- Cena 2: Base no Limite (Tremor + Bateria 24% -> 20% + Luzes Falhando) ----------------
const ScenePerrengue: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const hullCreak = beatFrame(scene, "hullCreak", fps);
  const batteryEnter = beatFrame(scene, "batteryEnter", fps);
  const dropStart = beatFrame(scene, "batteryDropStart", fps);
  const dropEnd = beatFrame(scene, "batteryDropEnd", fps);

  const creakBoost = frame >= hullCreak ? 2 : 0.9;
  const shakeX = Math.sin(frame * 1.15) * 5.5 * creakBoost;
  const shakeY = Math.cos(frame * 1.45) * 4 * creakBoost;
  const slowPush = interpolate(frame, [0, durationInFrames], [0, 0.14], clamp);

  const batteryPercent = interpolate(frame, [dropStart, dropEnd], [24, 20], clamp);
  const panelPop = spring({
    frame: frame - batteryEnter,
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  const lightFail =
    (frame > 35 && frame % 37 < 4) || (frame > hullCreak && frame % 19 < 3);

  return (
    <AbsoluteFill>
      <VCamera progress={slowPush} amount={1} focusX={540} focusY={900} shakeX={shakeX} shakeY={shakeY}>
        <SceneBackground scene={scene} />

        <Placed x={40} floorY={FLOOR_V} height={CHAR_V}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={frame >= dropStart ? "scared" : "sad"}
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="right"
            size={CHAR_V}
          />
        </Placed>

        {/* Painel de energia em destaque */}
        {frame >= batteryEnter && (
          <div
            style={{
              position: "absolute",
              left: 530,
              top: 340,
              transform: `scale(${panelPop})`,
              transformOrigin: "center center",
            }}
          >
            <BatteryPanel percent={batteryPercent} size={350} />
          </div>
        )}

        {/* Falha nas luzes do teto */}
        {lightFail && (
          <AbsoluteFill style={{ backgroundColor: "#04070d", opacity: 0.62, pointerEvents: "none" }} />
        )}
      </VCamera>
      <Badge
        text="ANTENAS: OFFLINE"
        at={6}
        x={56}
        y={100}
        color="#ef4444"
        textColor="#ffffff"
        fontSize={46}
      />
    </AbsoluteFill>
  );
};

// ---------------- Cena 3: Quatro da Manhã (Corredor Escuro + 04:00 + Flash Vermelho) ----------------
const SceneVigilia: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const clockBeat = beatFrame(scene, "clock", fps);
  const flashBeat = beatFrame(scene, "clickFlash", fps);
  const alertBeat = beatFrame(scene, "airlockAlert", fps);

  const paceX = moveX(frame, [0, flashBeat], [120, 290]);
  const face = faceOf(paceX, FLOOR_V, CHAR_V);
  const lightFail = frame % 23 < 5 || frame % 41 < 3;
  const flashOpacity = interpolate(
    frame,
    [flashBeat, flashBeat + 3, flashBeat + 14],
    [0, 0.85, 0],
    clamp,
  );
  const alertPop = spring({
    frame: frame - alertBeat,
    fps,
    config: { damping: 11, stiffness: 220 },
  });
  const creep = interpolate(frame, [0, durationInFrames], [0, 0.16], clamp);

  return (
    <AbsoluteFill>
      <VCamera
        progress={Math.max(creep, punch(frame, fps, flashBeat) * 0.28)}
        amount={1}
        focusX={face.x}
        focusY={face.y}
      >
        <SceneBackground scene={scene} />
        <div style={{ position: "absolute", left: 760, top: 690 }}>
          <DoorKeypad locked={frame < flashBeat} size={250} />
        </div>
        <Placed x={paceX} floorY={FLOOR_V} height={CHAR_V}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={frame >= flashBeat ? "scared" : "sad"}
            isWalking={frame < flashBeat}
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="right"
            size={CHAR_V}
          />
        </Placed>
        <AbsoluteFill
          style={{
            backgroundColor: "#020408",
            opacity: lightFail ? 0.65 : 0.36,
            pointerEvents: "none",
          }}
        />
      </VCamera>

      <SceneAlert scene={scene} />

      {/* Relógio digital 04:00 no canto superior direito */}
      <div
        style={{
          position: "absolute",
          right: 52,
          top: 90,
          transform: `scale(${1 + punch(frame, fps, clockBeat) * 0.14})`,
        }}
      >
        <DigitalClock time="04:00" size={125} />
      </div>

      {/* Flash vermelho súbito */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#ef4444",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Alerta: COMPORTA EXTERNA: ABERTA (3s) */}
      {frame >= alertBeat && (
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: 280,
            textAlign: "center",
            transform: `scale(${alertPop})`,
            background: "#dc2626",
            color: "#ffffff",
            border: "8px solid #1a1a1a",
            borderRadius: 18,
            padding: "20px 24px",
            fontFamily: "'Arial Black', Arial, sans-serif",
            fontWeight: 900,
            fontSize: 48,
            boxShadow: "10px 10px 0 #1a1a1a",
            letterSpacing: 1,
          }}
        >
          ⚠ COMPORTA EXTERNA: ABERTA (3s)
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- Cena 4: A Câmera Externa (CCTV 9:16 + Silhueta Acenando) ----------------
const SceneCamera: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const cctvCut = beatFrame(scene, "cctvCut", fps);
  const waveZoom = beatFrame(scene, "waveZoom", fps);

  if (frame < cctvCut) {
    const push = interpolate(frame, [0, cctvCut], [0, 0.2], clamp);
    return (
      <AbsoluteFill>
        <VCamera progress={push} amount={1} focusX={540} focusY={960}>
          <SceneBackground scene={scene} />
          <Placed x={50} floorY={FLOOR_V} height={CHAR_V}>
            <Astronaut {...HELENA} expression="normal" isTalking={false} size={CHAR_V} />
          </Placed>
          <Placed x={520} floorY={FLOOR_V} height={CHAR_V}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression="scared"
              isTalking={isTalkingAt(scene, frame, fps)}
              facing="left"
              size={CHAR_V}
            />
          </Placed>
        </VCamera>
        <Badge text="GRAVAÇÃO · CAM-01" at={4} x={56} y={100} color="#facc15" fontSize={48} />
      </AbsoluteFill>
    );
  }

  const cctvFrame = frame - cctvCut;
  const waveAngle = Math.sin(cctvFrame * 0.14) * 20;
  const zoomIn = interpolate(frame, [waveZoom, durationInFrames], [0, 0.32], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <VCamera progress={zoomIn} amount={1} focusX={540} focusY={880}>
        <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%">
          <rect width={VW} height={VH} fill="#5e1b12" />
          <polygon points="0,1180 220,980 510,1110 820,940 1080,1080 1080,1920 0,1920" fill="#3f110b" />
          <rect x={0} y={1360} width={VW} height={560} fill="#2a0a06" />

          {/* Névoa vermelha */}
          {new Array(30).fill(0).map((_, i) => {
            const sx = ((random(`vc4-x-${i}`) * 1400 + cctvFrame * (8 + (i % 5) * 4)) % 1400) - 160;
            const sy = 200 + random(`vc4-y-${i}`) * 1400;
            const rw = 65 + random(`vc4-w-${i}`) * 140;
            return (
              <ellipse
                key={i}
                cx={sx}
                cy={sy}
                rx={rw}
                ry={rw * 0.24}
                fill="#c2410c"
                opacity={0.35}
              />
            );
          })}

          {/* Silhueta grande de astronauta sem capacete acenando */}
          <g transform="translate(540 1020) scale(1.35)">
            <rect x={-52} y={130} width={44} height={130} rx={16} fill="#140d12" {...outlineProps} strokeWidth={6} />
            <rect x={8} y={130} width={44} height={130} rx={16} fill="#140d12" {...outlineProps} strokeWidth={6} />
            <rect x={-114} y={-20} width={42} height={145} rx={20} fill="#140d12" {...outlineProps} strokeWidth={6} />
            <g transform={`rotate(${-138 + waveAngle} 86 2)`}>
              <rect x={68} y={-14} width={42} height={150} rx={20} fill="#140d12" {...outlineProps} strokeWidth={6} />
            </g>
            <rect x={-82} y={-34} width={164} height={186} rx={44} fill="#140d12" {...outlineProps} strokeWidth={6} />
            <ellipse cx={0} cy={-116} rx={68} ry={78} fill="#140d12" {...outlineProps} strokeWidth={6} />
            <circle cx={-24} cy={-114} r={7} fill="#fde68a" opacity={0.85} />
            <circle cx={24} cy={-114} r={7} fill="#fde68a" opacity={0.85} />
          </g>

          {/* Névoa frontal */}
          {new Array(12).fill(0).map((_, i) => {
            const sx = ((random(`vc4f-x-${i}`) * 1400 + cctvFrame * (16 + (i % 4) * 5)) % 1400) - 160;
            const sy = 360 + random(`vc4f-y-${i}`) * 1100;
            return (
              <ellipse key={i} cx={sx} cy={sy} rx={130} ry={32} fill="#ea580c" opacity={0.22} />
            );
          })}
        </svg>
      </VCamera>
      <CctvOverlay cameraLabel="CAM-01" timestamp="04:00:12" layout="vertical" />
    </AbsoluteFill>
  );
};

// ---------------- Cena 5: O Zoom (CCTV ZOOM 4X + Freeze 1s na Pausa Longa) ----------------
const SceneZoom: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoomIn = beatFrame(scene, "zoomIn", fps);
  const freezeStart = beatFrame(scene, "freezeStart", fps);
  const freezeEnd = beatFrame(scene, "freezeEnd", fps);
  const mugBeat = beatFrame(scene, "mugHighlight", fps);

  const isFrozen = frame >= freezeStart && frame < freezeEnd;
  const effFrame = isFrozen
    ? freezeStart
    : frame >= freezeEnd
      ? frame - (freezeEnd - freezeStart)
      : frame;

  const fastZoom = spring({
    frame: effFrame - zoomIn,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });
  const mugPop = spring({
    frame: effFrame - mugBeat,
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  return (
    <AbsoluteFill>
      <VCamera progress={fastZoom} amount={0.42} focusX={540} focusY={940}>
        <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%">
          <rect width={VW} height={VH} fill="#5e1b12" />
          <polygon points="0,1180 220,980 510,1110 820,940 1080,1080 1080,1920 0,1920" fill="#3f110b" />
          {new Array(20).fill(0).map((_, i) => {
            const sx = ((random(`vc5-x-${i}`) * 1400 + effFrame * (10 + (i % 4) * 4)) % 1400) - 160;
            const sy = 200 + random(`vc5-y-${i}`) * 1300;
            return (
              <ellipse key={i} cx={sx} cy={sy} rx={95} ry={22} fill="#c2410c" opacity={0.3} />
            );
          })}
        </svg>

        {/* Narrador grande sorrindo calmo + caneca branca da Helena bem visível */}
        <Placed x={CENTER_X_V - 45} floorY={FLOOR_V - 10} height={820}>
          <Astronaut suitColor={NARRATOR_SUIT} expression="normal" isTalking={false} size={820} />
        </Placed>
        <Placed
          x={CENTER_X_V + 310}
          floorY={FLOOR_V - 240}
          height={250}
          style={{ transform: `scale(${1 + mugPop * 0.1})` }}
        >
          <CoffeeMug size={250} color="#ffffff" />
        </Placed>
      </VCamera>

      <CctvOverlay
        cameraLabel="CAM-01"
        timestamp="04:00:14"
        zoomLabel={effFrame >= zoomIn ? "ZOOM 4X" : "ZOOM 1X"}
        frozen={isFrozen}
        layout="vertical"
      />
    </AbsoluteFill>
  );
};

// ---------------- Cena 6: O Reflexo no Monitor 9:16 (Dra. Helena Encarando o Narrador) ----------------
const SceneReflexo: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const stareBeat = beatFrame(scene, "stareBeat", fps);
  const whisperBeat = beatFrame(scene, "whisperBeat", fps);

  const creepZoom = interpolate(frame, [0, durationInFrames], [0, 0.28], clamp);
  const starePunch = punch(frame, fps, stareBeat) * 0.2;

  return (
    <AbsoluteFill>
      <VCamera progress={creepZoom + starePunch} amount={1} focusX={480} focusY={900}>
        <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%">
          <rect width={VW} height={VH} fill="#14181f" />
          <rect x={44} y={56} width={VW - 88} height={VH - 112} rx={28} fill="#0c1118" {...outlineProps} strokeWidth={8} />
          <rect x={64} y={76} width={VW - 128} height={VH - 152} rx={20} fill="#261010" opacity={0.35} />
          {/* Reflexo diagonal no vidro */}
          <polygon points="80,1800 420,100 610,100 270,1800" fill="#ffffff" opacity={0.05} />
          <polygon points="350,1800 690,100 770,100 430,1800" fill="#ffffff" opacity={0.04} />
        </svg>

        {/* Reflexo semitransparente da Dra. Helena atrás encarando o narrador */}
        <Placed x={40} floorY={FLOOR_V - 40} height={760} style={{ opacity: 0.65 }}>
          <Astronaut
            {...HELENA}
            expression="normal"
            isTalking={frame >= whisperBeat}
            facing="right"
            size={760}
          />
        </Placed>
        <Placed x={345} floorY={FLOOR_V - 230} height={220} style={{ opacity: 0.65 }}>
          <CoffeeMug size={220} color="#ffffff" />
        </Placed>

        {/* Reflexo do narrador em primeiro plano, congelado */}
        <Placed x={500} floorY={FLOOR_V + 20} height={780} style={{ opacity: 0.58 }}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression="scared"
            isTalking={isTalkingAt(scene, frame, fps)}
            facing={frame >= stareBeat ? "left" : "right"}
            size={780}
          />
        </Placed>

        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {new Array(44).fill(0).map((_, i) => (
            <line key={i} x1={64} y1={90 + i * 40} x2={VW - 64} y2={90 + i * 40} stroke="#ffffff" strokeWidth={2} opacity={0.05} />
          ))}
        </svg>
      </VCamera>

      <SceneAlert scene={scene} />
    </AbsoluteFill>
  );
};

// ---------------- Cena 7: Loop — Close Dramático + Rachadura 9:16 no Visor ----------------
const SceneLoop: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const crackSnap = beatFrame(scene, "crackSnap", fps);
  const charSize = 840;
  const charX = VW / 2 - charSize / 3;
  const face = faceOf(charX, FLOOR_V + 40, charSize);

  const crackProgress = interpolate(frame, [crackSnap, crackSnap + 8], [0, 1], clamp);
  const joltDecay = Math.max(0, 1 - Math.max(0, frame - crackSnap) / 16);
  const shakeX = frame >= crackSnap ? Math.sin(frame * 2.7) * 20 * joltDecay : 0;
  const shakeY = frame >= crackSnap ? Math.cos(frame * 3.1) * 14 * joltDecay : 0;

  const zoom = interpolate(frame, [0, durationInFrames], [0.18, 0.72], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill>
      <VCamera
        progress={zoom}
        amount={1}
        focusX={face.x}
        focusY={face.y}
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <SceneBackground scene={scene} />
        <Placed x={charX} floorY={FLOOR_V + 40} height={charSize}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression="scared"
            hasHelmet
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="left"
            size={charSize}
          />
        </Placed>
      </VCamera>

      <VisorCrack progress={crackProgress} layout="vertical" />

      {frame >= crackSnap && frame < crackSnap + 4 && (
        <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.38, pointerEvents: "none" }} />
      )}

      <SceneAlert scene={scene} />
    </AbsoluteFill>
  );
};

export const EP2_SCENE_COMPONENTS: Record<Ep2SceneId, React.FC<SceneProps>> = {
  gancho: SceneGancho,
  perrengue: ScenePerrengue,
  vigilia: SceneVigilia,
  camera: SceneCamera,
  zoom: SceneZoom,
  reflexo: SceneReflexo,
  loop: SceneLoop,
};
