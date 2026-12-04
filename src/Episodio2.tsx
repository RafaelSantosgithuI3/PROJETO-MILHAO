import React from "react";
import {
  AbsoluteFill,
  Audio,
  getStaticFiles,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { DynamicSubtitles } from "./components/DynamicSubtitles";
import { secToFrame } from "./data/ep1Scenes";
import {
  EP2_AMBIENT,
  EP2_AMBIENT_VOLUME,
  EP2_AUDIO,
  EP2_AUDIO_START_FRAME,
  EP2_DURATION_FRAMES,
  EP2_FIRST_WORD_START_SEC,
  EP2_HORROR_RANGES,
  EP2_SCENES,
  EP2_WORDS,
} from "./data/ep2Scenes";
import { EP2_SCENE_COMPONENTS } from "./episodio2/scenes";

/**
 * Episódio 2 — Tela cheia 9:16 real (1080x1920, sem tarjas pretas).
 */
export const Episodio2: React.FC = () => {
  const { fps } = useVideoConfig();

  const files = getStaticFiles().map((f) => f.name.replace(/\\/g, "/"));
  const hasVoice = files.includes(EP2_AUDIO);
  const hasAmbient = files.includes(EP2_AMBIENT);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {/* Áudio inicia já na primeira palavra (zero silêncio em 0:00) */}
      {hasVoice && (
        <Audio src={staticFile(EP2_AUDIO)} startFrom={EP2_AUDIO_START_FRAME} />
      )}
      {hasAmbient && (
        <Audio src={staticFile(EP2_AMBIENT)} loop volume={EP2_AMBIENT_VOLUME} />
      )}

      {/* Cenas em tela cheia 1080x1920 */}
      {EP2_SCENES.map((scene, i) => {
        const SceneComponent = EP2_SCENE_COMPONENTS[scene.id];
        const from = Math.max(
          0,
          secToFrame(scene.startSec - EP2_FIRST_WORD_START_SEC, fps),
        );
        const next = EP2_SCENES[i + 1];
        const untilFrame = next
          ? secToFrame(next.startSec - EP2_FIRST_WORD_START_SEC, fps)
          : EP2_DURATION_FRAMES;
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

      {/* Legendas curtas estilo TikTok (2 a 4 palavras) no terço inferior */}
      <DynamicSubtitles
        words={EP2_WORDS}
        bottom={320}
        timeOffsetSec={EP2_FIRST_WORD_START_SEC}
        horrorRanges={EP2_HORROR_RANGES}
      />
    </AbsoluteFill>
  );
};
