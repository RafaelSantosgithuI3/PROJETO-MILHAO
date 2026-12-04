import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Astronaut } from "../components/Astronaut";
import { AlertLighting, BackgroundBase } from "../components/BackgroundBase";
import {
  BiometricMonitor,
  CoffeeMug,
  DustFootprints,
  IntercomRadio,
} from "../components/Props";
import {
  alertAt,
  backgroundAt,
  beatFrame,
  isTalkingAt,
} from "../data/ep1Scenes";
import type { Ep3Scene, Ep3SceneId } from "../data/ep3Scenes";
import {
  Badge,
  Camera,
  CHAR_SIZE,
  clamp,
  faceOf,
  HELENA,
  moveX,
  NARRATOR_SUIT,
  Placed,
  punch,
} from "../episodio1/helpers";

type SceneProps = { scene: Ep3Scene };

const FLOOR_ROOM = 1045;
const FLOOR_CORRIDOR = 1050;
const CENTER_X = 960 - CHAR_SIZE / 3;

const SceneBackground: React.FC<{ scene: Ep3Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <BackgroundBase
      variant={backgroundAt(scene, frame, fps)}
      alertMode={alertAt(scene, frame, fps)}
      separateAlertLayer
    />
  );
};

const SceneAlert: React.FC<{ scene: Ep3Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AlertLighting
      variant={backgroundAt(scene, frame, fps)}
      active={alertAt(scene, frame, fps)}
    />
  );
};

// ---------------- 1. Gancho — Três Respirações no Escuro (0 – 10.88s) ----------------
const SceneGancho: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const twoCrew = beatFrame(scene, "twoCrew", fps);
  const face = faceOf(CENTER_X, FLOOR_ROOM);
  // Energia piscando fraca no início
  const blackout = frame % 45 < 5 ? 0.55 : 0.2;

  return (
    <AbsoluteFill>
      <Camera progress={punch(frame, fps, twoCrew)} amount={0.55} focusX={face.x} focusY={face.y}>
        <SceneBackground scene={scene} />
        <Placed x={CENTER_X} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression="scared"
            isTalking={isTalkingAt(scene, frame, fps)}
            facing={frame >= twoCrew ? "left" : "right"}
            size={CHAR_SIZE}
          />
        </Placed>
        <AbsoluteFill style={{ backgroundColor: "#000000", opacity: blackout, pointerEvents: "none" }} />
      </Camera>
      <SceneAlert scene={scene} />
      <Badge
        text="DIA 16 · KEPLER-9"
        at={beatFrame(scene, "title", fps)}
        x={60}
        y={110}
        color="#ffd740"
        fontSize={64}
      />
      <Badge
        text="TRIPULAÇÃO: 2"
        at={twoCrew}
        x={1360}
        y={120}
        color="#ff5252"
        textColor="#ffffff"
        fontSize={52}
        rotate={3}
      />
    </AbsoluteFill>
  );
};

// ---------------- 2. O Perrengue — Base Congelando (10.88 – 19.90s) ----------------
const ScenePerrengue: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const coldAir = beatFrame(scene, "coldAir", fps);
  const shakeX = Math.sin(frame * 1.1) * 4;
  const shakeY = Math.cos(frame * 1.4) * 3;
  const flicker = frame % 28 < 4 ? 0.45 : 0;

  return (
    <AbsoluteFill>
      <Camera shakeX={shakeX} shakeY={shakeY}>
        <SceneBackground scene={scene} />
        <Placed x={180} floorY={FLOOR_CORRIDOR} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression="sad"
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="right"
            size={CHAR_SIZE}
          />
        </Placed>
        <AbsoluteFill style={{ backgroundColor: "#050a14", opacity: flicker, pointerEvents: "none" }} />
      </Camera>
      <SceneAlert scene={scene} />
      <Badge
        text="BATERIA: 0%"
        at={beatFrame(scene, "batteryZero", fps)}
        x={1240}
        y={170}
        color="#ff5252"
        textColor="#ffffff"
      />
      <Badge
        text="ENERGIA CRÍTICA"
        at={coldAir}
        x={1160}
        y={310}
        color="#40c4ff"
        rotate={2}
      />
    </AbsoluteFill>
  );
};

// ---------------- 3. A Busca — Passos no Corredor (19.90 – 30.10s) ----------------
const SceneBusca: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const footsteps = beatFrame(scene, "footsteps", fps);
  const x = moveX(frame, [0, durationInFrames - 20], [180, 980]);
  // Silhueta sutil da Dra. Helena seguindo atrás
  const shadowX = moveX(frame, [footsteps, durationInFrames], [-260, 260]);
  const turned = frame >= footsteps + 35;

  return (
    <AbsoluteFill>
      <Camera>
        <SceneBackground scene={scene} />
        <Placed x={820} floorY={FLOOR_CORRIDOR + 10} height={140}>
          <DustFootprints size={140} />
        </Placed>
        <div style={{ position: "absolute", left: 1520, top: 360 }}>
          <IntercomRadio isBlinking={false} size={220} />
        </div>
        {/* Cone suave de lanterna na frente do narrador */}
        <svg
          viewBox="0 0 1920 1080"
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <polygon
            points={`${x + 240},${FLOOR_CORRIDOR - 250} ${x + 920},${FLOOR_CORRIDOR - 520} ${x + 920},${FLOOR_CORRIDOR + 40}`}
            fill="#fff8c4"
            opacity={0.14}
          />
        </svg>
        {/* Vulto da Dra. Helena atrás */}
        {frame >= footsteps && (
          <Placed x={shadowX} floorY={FLOOR_CORRIDOR} height={CHAR_SIZE} style={{ opacity: 0.65 }}>
            <Astronaut {...HELENA} expression="normal" isWalking isTalking={false} size={CHAR_SIZE} />
          </Placed>
        )}
        <Placed x={x} floorY={FLOOR_CORRIDOR} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={turned ? "scared" : "sad"}
            isWalking={frame < durationInFrames - 20}
            isTalking={isTalkingAt(scene, frame, fps)}
            facing={turned ? "left" : "right"}
            size={CHAR_SIZE}
          />
        </Placed>
      </Camera>
      <SceneAlert scene={scene} />
    </AbsoluteFill>
  );
};

// ---------------- 4. A Virada — O Monitor Biométrico (30.10 – 41.54s) ----------------
const SceneVirada: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const monitorOn = beatFrame(scene, "monitorOn", fps);
  const wrongPulse = beatFrame(scene, "wrongPulse", fps);
  const x = moveX(frame, [0, 45], [-320, 360]);
  const pop = spring({
    frame: frame - monitorOn,
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  return (
    <AbsoluteFill>
      <Camera progress={punch(frame, fps, wrongPulse)} amount={0.35} focusX={1320} focusY={460}>
        <SceneBackground scene={scene} />
        <Placed x={x} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={frame >= monitorOn ? "scared" : "normal"}
            isWalking={frame < 45}
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="right"
            size={CHAR_SIZE}
          />
        </Placed>
        {frame >= monitorOn && (
          <div
            style={{
              position: "absolute",
              left: 1020,
              top: 230,
              transform: `scale(${pop})`,
              transformOrigin: "center center",
            }}
          >
            <BiometricMonitor highlightHelena={false} size={460} />
          </div>
        )}
      </Camera>
      <SceneAlert scene={scene} />
      <Badge
        text="BIOMETRIA ATIVA"
        at={monitorOn}
        x={60}
        y={110}
        color="#69f0ae"
        fontSize={48}
      />
    </AbsoluteFill>
  );
};

// ---------------- 5. O Choque — Zero Batimentos (41.54 – 51.41s) ----------------
const SceneChoque: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zeroBpm = beatFrame(scene, "zeroBpm", fps);
  const narratorX = 360;
  const face = faceOf(narratorX, FLOOR_ROOM);

  return (
    <AbsoluteFill>
      <Camera progress={punch(frame, fps, zeroBpm)} amount={0.55} focusX={1240} focusY={520}>
        <Camera progress={punch(frame, fps, 15, zeroBpm)} amount={0.3} focusX={face.x + 280} focusY={face.y}>
          <SceneBackground scene={scene} />
          <Placed x={narratorX} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression="scared"
              isTalking={isTalkingAt(scene, frame, fps)}
              facing="right"
              size={CHAR_SIZE}
            />
          </Placed>
          <div style={{ position: "absolute", left: 1020, top: 230 }}>
            <BiometricMonitor highlightHelena={frame >= zeroBpm} size={460} />
          </div>
        </Camera>
      </Camera>
      <SceneAlert scene={scene} />
      <Badge
        text="DRA. HELENA: 0 BPM"
        at={zeroBpm}
        x={60}
        y={110}
        color="#ff5252"
        textColor="#ffffff"
        fontSize={52}
      />
    </AbsoluteFill>
  );
};

// ---------------- 6. O Terror Leve — Atrás do Pescoço (51.41 – 60.65s) ----------------
const SceneTerror: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const helenaBehind = beatFrame(scene, "helenaBehind", fps);
  const whisper = beatFrame(scene, "whisper", fps);
  const lookWindow = beatFrame(scene, "lookWindow", fps);

  const helenaX = moveX(frame, [helenaBehind, helenaBehind + 38], [-320, 480]);
  const narratorX = 880;
  const helenaFace = faceOf(helenaX, FLOOR_ROOM);
  const narratorFace = faceOf(narratorX, FLOOR_ROOM);

  return (
    <AbsoluteFill>
      <Camera progress={punch(frame, fps, lookWindow)} amount={0.5} focusX={narratorFace.x} focusY={narratorFace.y}>
        <Camera progress={punch(frame, fps, whisper, lookWindow)} amount={0.65} focusX={helenaFace.x + 120} focusY={helenaFace.y}>
          <SceneBackground scene={scene} />
          <Placed x={helenaX} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut
              {...HELENA}
              expression="normal"
              isWalking={frame >= helenaBehind && frame < helenaBehind + 38}
              isTalking={frame >= whisper && frame < lookWindow}
              size={CHAR_SIZE}
            />
          </Placed>
          <Placed x={helenaX + 225} floorY={FLOOR_ROOM - 140} height={170}>
            <CoffeeMug size={170} color="#ffffff" />
          </Placed>
          <Placed x={narratorX} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression="scared"
              isTalking={isTalkingAt(scene, frame, fps)}
              facing={frame >= whisper && frame < lookWindow ? "left" : "right"}
              size={CHAR_SIZE}
            />
          </Placed>
        </Camera>
      </Camera>
      <SceneAlert scene={scene} />
    </AbsoluteFill>
  );
};

// ---------------- 7. Loop — Quem Está Respirando Comigo? (60.65 – 65.55s) ----------------
const SceneLoop: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const face = faceOf(CENTER_X, FLOOR_ROOM);
  const zoom = interpolate(frame, [0, durationInFrames], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill>
      <Camera progress={zoom} amount={0.7} focusX={face.x} focusY={face.y}>
        <SceneBackground scene={scene} />
        <div style={{ position: "absolute", left: 180, top: 340 }}>
          <IntercomRadio isBlinking blinkInterval={3} size={240} />
        </div>
        {/* Dra. Helena imóvel atrás, encarando em silêncio */}
        <Placed x={460} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
          <Astronaut {...HELENA} expression="normal" isTalking={false} size={CHAR_SIZE} />
        </Placed>
        <Placed x={685} floorY={FLOOR_ROOM - 140} height={170}>
          <CoffeeMug size={170} color="#ffffff" />
        </Placed>
        <Placed x={CENTER_X} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression="scared"
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="left"
            size={CHAR_SIZE}
          />
        </Placed>
      </Camera>
      <SceneAlert scene={scene} />
      <Badge
        text="3 RESPIRAÇÕES..."
        at={beatFrame(scene, "questionBadge", fps)}
        x={60}
        y={110}
        color="#ff5252"
        textColor="#ffffff"
        fontSize={52}
      />
    </AbsoluteFill>
  );
};

export const EP3_SCENE_COMPONENTS: Record<Ep3SceneId, React.FC<SceneProps>> = {
  gancho: SceneGancho,
  perrengue: ScenePerrengue,
  busca: SceneBusca,
  virada: SceneVirada,
  choque: SceneChoque,
  terror: SceneTerror,
  loop: SceneLoop,
};
