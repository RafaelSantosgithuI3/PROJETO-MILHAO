import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  getStaticFiles,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import {
  EP1_AMBIENT,
  EP1_AMBIENT_VOLUME,
  EP1_AUDIO,
  EP1_AUDIO_FALLBACKS,
  EP1_DURATION_SEC,
  EP1_SCENES,
  secToFrame,
} from "./data/ep1Scenes";
import { STAGE_H, STAGE_W } from "./episodio1/helpers";
import { SCENE_COMPONENTS } from "./episodio1/scenes";
import { buildCues, Subtitles } from "./episodio1/Subtitles";

// Layout vertical 1080x1920 com área 16:9 centralizada
const OUT_W = 1080;
const STAGE_SCALE = OUT_W / STAGE_W; // 0.5625
const VIDEO_H = Math.round(STAGE_H * STAGE_SCALE); // 608
const VIDEO_TOP = Math.round((1920 - VIDEO_H) / 2); // 656

export const Episodio1: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = useMemo(() => buildCues(EP1_SCENES), []);

  const files = getStaticFiles().map((f) => f.name.replace(/\\/g, "/"));
  const voiceFile = [EP1_AUDIO, ...EP1_AUDIO_FALLBACKS].find((f) =>
    files.includes(f),
  );
  const hasAmbient = files.includes(EP1_AMBIENT);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {voiceFile && <Audio src={staticFile(voiceFile)} />}
      {hasAmbient && (
        <Audio src={staticFile(EP1_AMBIENT)} loop volume={EP1_AMBIENT_VOLUME} />
      )}

      {/* Área de vídeo 16:9 */}
      <div
        style={{
          position: "absolute",
          top: VIDEO_TOP,
          left: 0,
          width: OUT_W,
          height: VIDEO_H,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${STAGE_SCALE})`,
            transformOrigin: "top left",
          }}
        >
          {EP1_SCENES.map((scene, i) => {
            const SceneComponent = SCENE_COMPONENTS[scene.id];
            const from = secToFrame(scene.startSec, fps);
            // Cena fica na tela até a próxima começar (evita quadros pretos nos vãos)
            const next = EP1_SCENES[i + 1];
            const untilSec = next ? next.startSec : EP1_DURATION_SEC;
            return (
              <Sequence
                key={scene.id}
                name={scene.label}
                from={from}
                durationInFrames={secToFrame(untilSec, fps) - from}
              >
                <SceneComponent scene={scene} />
              </Sequence>
            );
          })}
        </div>
      </div>

      {/* Legendas na faixa inferior */}
      <Subtitles cues={cues} top={VIDEO_TOP + VIDEO_H + 70} />
    </AbsoluteFill>
  );
};
