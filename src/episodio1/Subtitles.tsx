import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneTiming, SubtitleCue } from "../data/ep1Scenes";

const MAX_CHUNK = 48;

/** Divide frases longas na vírgula mais próxima do meio. */
const splitLong = (sentence: string): string[] => {
  if (sentence.length <= MAX_CHUNK) {
    return [sentence];
  }
  const commas = [...sentence.matchAll(/, /g)].map((m) => m.index ?? 0);
  if (commas.length === 0) {
    return [sentence];
  }
  const mid = sentence.length / 2;
  const cut = commas.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
  return [
    ...splitLong(sentence.slice(0, cut + 1).trim()),
    ...splitLong(sentence.slice(cut + 1).trim()),
  ];
};

const autoCues = (scene: SceneTiming, text: string): SubtitleCue[] => {
  const chunks = text
    .split(/(?<=[.!?…])\s+/)
    .flatMap(splitLong)
    .filter((c) => c.length > 0);
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const duration = scene.endSec - scene.startSec;
  let t = scene.startSec;
  return chunks.map((c) => {
    const d = (c.length / total) * duration;
    const cue = { text: c, startSec: t, endSec: t + d };
    t += d;
    return cue;
  });
};

export const buildCues = (scenes: SceneTiming[]): SubtitleCue[] =>
  scenes.flatMap((scene) =>
    typeof scene.subtitle === "string"
      ? autoCues(scene, scene.subtitle)
      : scene.subtitle,
  );

/** Legenda centralizada: branca, bold, caixa alta, contorno preto grosso. */
export const Subtitles: React.FC<{
  cues: SubtitleCue[];
  top: number;
}> = ({ cues, top }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const sec = frame / fps;
  const cue = cues.find((c) => sec >= c.startSec && sec < c.endSec);
  if (!cue) {
    return null;
  }
  const pop = spring({
    frame: frame - Math.round(cue.startSec * fps),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.5 },
  });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 80,
        width: width - 160,
        display: "flex",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          transform: `scale(${0.85 + pop * 0.15})`,
          opacity: pop,
          fontFamily: "'Arial Black', Arial, sans-serif",
          fontWeight: 900,
          // blocos longos ficam um pouco menores para caber na faixa inferior
          fontSize: cue.text.length > 80 ? 54 : 66,
          lineHeight: 1.15,
          textTransform: "uppercase",
          color: "#ffffff",
          WebkitTextStroke: "14px #000000",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 #000000",
          letterSpacing: 1,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
