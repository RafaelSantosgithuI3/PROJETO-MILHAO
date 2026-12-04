import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Astronaut } from "../components/Astronaut";
import { AlertLighting, BackgroundBase } from "../components/BackgroundBase";
import { CoffeeMug, IntercomRadio } from "../components/Props";
import {
  alertAt,
  backgroundAt,
  beatFrame,
  Ep1Scene,
  isTalkingAt,
  SceneId,
} from "../data/ep1Scenes";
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
} from "./helpers";

type SceneProps = { scene: Ep1Scene };

const FLOOR_ROOM = 1045;
const FLOOR_CORRIDOR = 1050;
/** X para o personagem ficar centralizado no palco 1920. */
const CENTER_X = 960 - CHAR_SIZE / 3;

/** Cenário da cena (fundo), respeitando trocas de fundo e alertFromSec do data file. */
const SceneBackground: React.FC<{ scene: Ep1Scene }> = ({ scene }) => {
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

/** Luz de emergência pulsando POR CIMA do console e dos personagens. */
const SceneAlert: React.FC<{ scene: Ep1Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AlertLighting
      variant={backgroundAt(scene, frame, fps)}
      active={alertAt(scene, frame, fps)}
    />
  );
};

// ---------------- 1. Gancho (0 – 8.9s) ----------------
const SceneGancho: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walk: [number, number] = [0, beatFrame(scene, "walkEnd", fps)];
  const x = moveX(frame, walk, [-420, 560]);
  const noSleep = beatFrame(scene, "noSleep", fps);
  const face = faceOf(x, FLOOR_ROOM);

  return (
    <AbsoluteFill>
      <Camera progress={punch(frame, fps, noSleep)} amount={0.45} focusX={face.x} focusY={face.y}>
        <SceneBackground scene={scene} />
        <Badge text="O₂ 100%" at={beatFrame(scene, "oxygen", fps)} x={150} y={520} color="#69f0ae" />
        <Placed x={x} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={frame >= noSleep ? "sad" : "normal"}
            isWalking={frame < walk[1]}
            isTalking={isTalkingAt(scene, frame, fps)}
            size={CHAR_SIZE}
          />
        </Placed>
      </Camera>
      <SceneAlert scene={scene} />
      <Badge text="DIA 14 · KEPLER-9" at={beatFrame(scene, "title", fps)} x={60} y={110} color="#ffd740" fontSize={64} />
    </AbsoluteFill>
  );
};

// ---------------- 2. O Perrengue (9 – 22.9s) ----------------
const ScenePerrengue: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nothing = beatFrame(scene, "nothingSurvives", fps);
  const push = interpolate(frame, [nothing, nothing + 75], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  // tremidinha da tempestade
  const shakeX = Math.sin(frame * 0.9) * 3;
  const shakeY = Math.cos(frame * 1.3) * 2;

  return (
    <AbsoluteFill>
      <Camera progress={push} amount={0.15} focusX={960} focusY={460} shakeX={shakeX} shakeY={shakeY}>
        <SceneBackground scene={scene} />
        {/* Narrador olhando pela janela */}
        <Placed x={150} floorY={FLOOR_CORRIDOR} height={CHAR_SIZE}>
          <Astronaut
            suitColor={NARRATOR_SUIT}
            expression={frame >= beatFrame(scene, "sad", fps) ? "sad" : "normal"}
            isTalking={isTalkingAt(scene, frame, fps)}
            facing="right"
            size={CHAR_SIZE}
          />
        </Placed>
      </Camera>
      <SceneAlert scene={scene} />
      <Badge text="ANTENAS: OFFLINE" at={beatFrame(scene, "antennas", fps)} x={1180} y={170} color="#ff5252" textColor="#ffffff" />
      <Badge text="-80 °C" at={beatFrame(scene, "temperature", fps)} x={1180} y={300} color="#40c4ff" rotate={2} />
      <Badge text="RADIAÇÃO: 10 MIN" at={beatFrame(scene, "radiation", fps)} x={1180} y={430} color="#ffd740" />
    </AbsoluteFill>
  );
};

// ---------------- 3. A Virada (23 – 34.9s) ----------------
const RADIO_WALL = { x: 180, y: 340, size: 240 };

const SceneVirada: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x = 820;
  const ring = beatFrame(scene, "radioRing", fps);
  const voice = beatFrame(scene, "helenaVoice", fps);
  const face = faceOf(x, FLOOR_ROOM);
  const ringing = frame >= ring;
  const radioShake = ringing ? Math.sin(frame * 1.6) * 4 * Math.max(0, 1 - (frame - ring) / 40) : 0;
  const radioCenter = {
    x: RADIO_WALL.x + (RADIO_WALL.size * 0.8) / 2,
    y: RADIO_WALL.y + RADIO_WALL.size / 2,
  };

  return (
    <AbsoluteFill>
      {/* Zoom 2: câmera vai para o rádio quando a voz da Helena começa */}
      <Camera progress={punch(frame, fps, voice)} amount={0.4} focusX={radioCenter.x} focusY={radioCenter.y}>
        {/* Zoom 1: susto no rosto quando o rádio toca */}
        <Camera progress={punch(frame, fps, ring, voice)} amount={0.55} focusX={face.x} focusY={face.y}>
          <SceneBackground scene={scene} />
          <div
            style={{
              position: "absolute",
              left: RADIO_WALL.x,
              top: RADIO_WALL.y,
              transform: `rotate(${radioShake}deg)`,
            }}
          >
            <IntercomRadio isBlinking={ringing} size={RADIO_WALL.size} />
          </div>
          <Badge text="COMPORTA EXTERNA" at={ring} x={120} y={290} fontSize={30} rotate={-2} />
          <Placed x={x} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression="scared"
              isTalking={isTalkingAt(scene, frame, fps)}
              facing={ringing ? "left" : "right"}
              size={CHAR_SIZE}
            />
          </Placed>
        </Camera>
      </Camera>
      <SceneAlert scene={scene} />
      <Badge text="03:00" at={beatFrame(scene, "threeAM", fps)} x={1640} y={110} color="#1a1a1a" textColor="#ff5252" fontSize={72} rotate={3} />
    </AbsoluteFill>
  );
};

// ---------------- 4. O Terror Leve (35 – 48.9s) ----------------
const SceneTerror: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const runStart = beatFrame(scene, "runStart", fps);
  const runEnd = beatFrame(scene, "runEnd", fps);
  const helena = beatFrame(scene, "helena", fps);
  const stare = beatFrame(scene, "stare", fps);
  const release = beatFrame(scene, "release", fps);

  // 35–36s parado puxando o ar; 36–40s corre até o centro; para seco em 40s
  const narratorWorldX = interpolate(frame, [runStart, runEnd], [-420, CENTER_X], clamp);
  const running = frame >= runStart && frame < runEnd;
  const frozen = frame >= runEnd;

  // 42.5s: câmera desliza revelando a Helena ao lado
  const pan = interpolate(frame, [helena, helena + 24], [0, 760], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const helenaX = -640 + pan;
  const narratorX = narratorWorldX + pan;
  const helenaFace = faceOf(helenaX, FLOOR_ROOM);
  const narratorFace = faceOf(narratorX, FLOOR_ROOM);

  return (
    <AbsoluteFill>
      {/* Zoom de susto final no narrador */}
      <Camera progress={punch(frame, fps, release)} amount={0.6} focusX={narratorFace.x} focusY={narratorFace.y}>
        {/* Zoom na Helena encarando */}
        <Camera progress={punch(frame, fps, stare, release)} amount={0.7} focusX={helenaFace.x} focusY={helenaFace.y}>
          <AbsoluteFill style={{ transform: `translateX(${pan * 0.15 - 57}px) scale(1.15)` }}>
            <SceneBackground scene={scene} />
          </AbsoluteFill>
          <Placed x={helenaX} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut {...HELENA} expression="normal" isTalking={false} size={CHAR_SIZE} />
          </Placed>
          {/* Café na mão da Helena */}
          <Placed x={helenaX + 225} floorY={FLOOR_ROOM - 140} height={170}>
            <CoffeeMug size={170} color="#ffffff" />
          </Placed>
          <Placed x={narratorX} floorY={FLOOR_ROOM} height={CHAR_SIZE}>
            <Astronaut
              suitColor={NARRATOR_SUIT}
              expression={frozen ? "scared" : "normal"}
              isWalking={running}
              isTalking={isTalkingAt(scene, frame, fps)}
              facing={frozen ? "left" : "right"}
              size={CHAR_SIZE}
            />
          </Placed>
        </Camera>
      </Camera>
      <SceneAlert scene={scene} />
    </AbsoluteFill>
  );
};

// ---------------- 5. Loop (49 – 55s) ----------------
const SceneLoop: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const laugh = beatFrame(scene, "laugh", fps);
  const laughing = frame >= laugh;
  const face = faceOf(CENTER_X, FLOOR_ROOM);
  // Zoom lento fechando no rosto
  const zoom = interpolate(frame, [0, durationInFrames], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const radioRot = laughing ? Math.sin(frame * 1.4) * 5 : 0;
  const radioHop = laughing ? Math.abs(Math.sin(frame * 0.7)) * -10 : 0;

  return (
    <AbsoluteFill>
      <Camera progress={zoom} amount={0.9} focusX={face.x} focusY={face.y}>
        <SceneBackground scene={scene} />
        <div
          style={{
            position: "absolute",
            left: RADIO_WALL.x,
            top: RADIO_WALL.y,
            transform: `translateY(${radioHop}px) rotate(${radioRot}deg)`,
          }}
        >
          <IntercomRadio isBlinking blinkInterval={3} size={RADIO_WALL.size} />
        </div>
        <Badge text="HA!" at={laugh} x={440} y={380} color="#ff5252" textColor="#ffffff" rotate={8} />
        <Badge text="HA HA!" at={laugh + 12} x={430} y={520} color="#ff5252" textColor="#ffffff" rotate={-6} />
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
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: Record<SceneId, React.FC<SceneProps>> = {
  gancho: SceneGancho,
  perrengue: ScenePerrengue,
  virada: SceneVirada,
  terror: SceneTerror,
  loop: SceneLoop,
};
