import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  getStaticFiles,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { secToFrame } from "./data/ep1Scenes";
import {
  EP3_AMBIENT,
  EP3_AMBIENT_VOLUME,
  EP3_AUDIO,
  EP3_DURATION_FRAMES,
  EP3_SCENES,
} from "./data/ep3Scenes";
import { STAGE_H, STAGE_W } from "./episodio1/helpers";
import { buildCues, Subtitles } from "./episodio1/Subtitles";
import { EP3_SCENE_COMPONENTS } from "./episodio3/scenes";

// Layout vertical 1080x1920 com área 16:9 centralizada
const OUT_W = 1080;
const STAGE_SCALE = OUT_W / STAGE_W;
const VIDEO_H = Math.round(STAGE_H * STAGE_SCALE); // 608
const VIDEO_TOP = Math.round((1920 - VIDEO_H) / 2); // 656

export const Episodio3: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = useMemo(() => buildCues(EP3_SCENES), []);

  const files = getStaticFiles().map((f) => f.name.replace(/\\/g, "/"));
  const hasVoice = files.includes(EP3_AUDIO);
  const hasAmbient = files.includes(EP3_AMBIENT);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {hasVoice && <Audio src={staticFile(EP3_AUDIO)} />}
      {hasAmbient && (
        <Audio src={staticFile(EP3_AMBIENT)} loop volume={EP3_AMBIENT_VOLUME} />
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
          {EP3_SCENES.map((scene, i) => {
            const SceneComponent = EP3_SCENE_COMPONENTS[scene.id];
            const from = secToFrame(scene.startSec, fps);
            const next = EP3_SCENES[i + 1];
            const untilFrame = next
              ? secToFrame(next.startSec, fps)
              : EP3_DURATION_FRAMES;
            return (
              <Sequence
                key={scene.id}
                name={scene.label}
                from={from}
                durationInFrames={untilFrame - from}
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
