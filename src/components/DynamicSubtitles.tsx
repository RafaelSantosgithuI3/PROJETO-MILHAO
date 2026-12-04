import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type WordTiming = {
  text: string;
  startSec: number;
  endSec: number;
};

type WordChunk = {
  words: WordTiming[];
  startSec: number;
  endSec: number;
};

const MAX_WORDS_PER_CHUNK = 3;
const GAP_BREAK_SEC = 0.45;

/**
 * Agrupa palavras individuais em blocos curtos de 2 a 4 palavras (estilo TikTok),
 * quebrando em fins de frase (. ! ? …) ou pausas longas.
 */
const groupWords = (words: WordTiming[]): WordChunk[] => {
  const chunks: WordChunk[] = [];
  let buf: WordTiming[] = [];

  const flush = () => {
    if (buf.length === 0) return;
    chunks.push({
      words: buf,
      startSec: buf[0].startSec,
      endSec: buf[buf.length - 1].endSec,
    });
    buf = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = buf[buf.length - 1];
    if (prev && w.startSec - prev.endSec >= GAP_BREAK_SEC) {
      flush();
    }

    buf.push(w);

    const endsSentence = /[.!?…:]$/.test(w.text);
    const endsClause = /[,—;]$/.test(w.text);
    const next = words[i + 1];
    const remaining = words.length - 1 - i;

    if (endsSentence) {
      flush();
    } else if (endsClause && buf.length >= 2) {
      flush();
    } else if (buf.length >= MAX_WORDS_PER_CHUNK) {
      // Evita deixar 1 palavra órfã antes de fim de frase (permite até 4 palavras)
      if (remaining === 1 && next && /[.!?…]$/.test(next.text)) {
        continue;
      }
      flush();
    }
  }

  flush();
  return chunks;
};

export type DynamicSubtitlesProps = {
  words: WordTiming[];
  /** Posição a partir do fundo (padrão: 320px, acima da barra do TikTok). */
  bottom?: number;
  /** Posição alternativa a partir do topo (sobrescreve bottom se informado). */
  top?: number;
  /** Deslocamento em segundos caso o áudio tenha sido cortado no início (startFrom). */
  timeOffsetSec?: number;
  /** Intervalos [startSec, endSec] de terror/tensão onde o destaque fica vermelho (#EF4444). */
  horrorRanges?: [number, number][];
};

/**
 * Legendas dinâmicas estilo TikTok (2 a 4 palavras por vez),
 * sem fade-in no primeiro bloco (Frame 0 imediato), destacando a palavra falada
 * em amarelo (#FACC15) ou vermelho (#EF4444) nos momentos de terror.
 */
export const DynamicSubtitles: React.FC<DynamicSubtitlesProps> = ({
  words,
  bottom = 320,
  top,
  timeOffsetSec = 0,
  horrorRanges = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const chunks = useMemo(() => groupWords(words), [words]);
  const sec = frame / fps + timeOffsetSec;

  const activeIdx = chunks.findIndex((c, idx) => {
    const next = chunks[idx + 1];
    const displayEnd = next
      ? Math.min(next.startSec, c.endSec + 0.35)
      : c.endSec + 0.35;
    return sec >= c.startSec && sec < displayEnd;
  });

  if (activeIdx === -1) {
    return null;
  }

  const chunk = chunks[activeIdx];
  // Sem fade-in no bloco inicial (Frame 0 já aparece 100% nítido)
  const pop =
    activeIdx === 0
      ? 1
      : spring({
          frame: Math.max(0, frame - Math.round((chunk.startSec - timeOffsetSec) * fps)),
          fps,
          config: { damping: 14, stiffness: 300, mass: 0.4 },
        });

  const isHorror = horrorRanges.some(([a, b]) => sec >= a && sec < b);
  const highlightColor = isHorror ? "#EF4444" : "#FACC15";

  let activeWordIdx = chunk.words.findIndex(
    (w) => sec >= w.startSec && sec <= w.endSec + 0.08,
  );
  if (activeWordIdx === -1) {
    for (let i = chunk.words.length - 1; i >= 0; i--) {
      if (sec >= chunk.words[i].startSec) {
        activeWordIdx = i;
        break;
      }
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        ...(top !== undefined ? { top } : { bottom }),
        left: 60,
        width: width - 120,
        display: "flex",
        justifyContent: "center",
        textAlign: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${0.92 + pop * 0.08})`,
          opacity: activeIdx === 0 ? 1 : pop,
          fontFamily: "'Arial Black', Arial, sans-serif",
          fontWeight: 900,
          fontSize: 78,
          lineHeight: 1.15,
          textTransform: "uppercase",
          letterSpacing: 1,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 28,
          rowGap: 10,
        }}
      >
        {chunk.words.map((w, i) => {
          const active = i === activeWordIdx;
          return (
            <span
              key={`${chunk.startSec}-${i}`}
              style={{
                display: "inline-block",
                color: active ? highlightColor : "#FFFFFF",
                transform: active ? "scale(1.08)" : "scale(1)",
                WebkitTextStroke: "16px #000000",
                paintOrder: "stroke fill",
                textShadow: active
                  ? `0 8px 0 #000000, 0 0 24px ${highlightColor}99`
                  : "0 8px 0 #000000",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
