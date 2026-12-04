import ep2Timings from "../../scripts/ep2-timings.json";
import type { WordTiming } from "../components/DynamicSubtitles";
import type { Ep1Scene } from "./ep1Scenes";

/**
 * ROTEIRO E SINCRONIA DO EPISÓDIO 2 (DIA 15 — TELA CHEIA 9:16)
 * ------------------------------------------------------------
 * Tempos reais extraídos diretamente de `scripts/ep2-timings.json`
 * (ElevenLabs eleven_v3 · 166 palavras · 70.73s).
 */

export const EP2_FPS = 30;
export const EP2_WORDS: WordTiming[] = ep2Timings.segments;
export const EP2_FIRST_WORD_START_SEC: number = EP2_WORDS[0]?.startSec ?? 0;
export const EP2_AUDIO_START_FRAME = Math.round(
  EP2_FIRST_WORD_START_SEC * EP2_FPS,
);
export const EP2_DURATION_SEC: number =
  ep2Timings.totalDurationSec - EP2_FIRST_WORD_START_SEC;
export const EP2_DURATION_FRAMES = Math.ceil(EP2_DURATION_SEC * EP2_FPS); // 2122 frames

export const EP2_AUDIO = "audio/ep2.mp3";
export const EP2_AMBIENT = "audio/ambiente.mp3";
export const EP2_AMBIENT_VOLUME = 0.15;

/** Intervalos de terror/tensão onde a palavra ativa das legendas fica vermelha (#EF4444). */
export const EP2_HORROR_RANGES: [number, number][] = [
  [27.55, 34.92],
  [45.35, 70.73],
];

export type Ep2SceneId =
  | "gancho"
  | "perrengue"
  | "vigilia"
  | "camera"
  | "zoom"
  | "reflexo"
  | "loop";

export type Ep2Scene = Omit<Ep1Scene, "id"> & {
  id: Ep2SceneId;
};

export const EP2_SCENES: Ep2Scene[] = [
  {
    id: "gancho",
    label: "Cena 1: Gancho — Pegadas",
    startSec: 0,
    endSec: 12.22,
    background: "corridor",
    alertMode: false,
    audioCue: "[nervous]",
    talkingRanges: [
      [0.0, 5.68],
      [6.87, 11.44],
    ],
    subtitle: "",
    beats: {
      title: 0.0,
      footprints: 0.22,
      ozone: 6.87,
      keypad: 9.5,
    },
  },
  {
    id: "perrengue",
    label: "Cena 2: Base no Limite",
    startSec: 12.22,
    endSec: 23.32,
    background: "window-storm",
    alertMode: false,
    audioCue: "[sighs]",
    talkingRanges: [
      [12.22, 14.84],
      [15.06, 20.56],
      [20.6, 22.88],
    ],
    subtitle: "",
    beats: {
      hullCreak: 15.06,
      batteryEnter: 18.12,
      batteryDropStart: 20.76,
      batteryDropEnd: 22.46,
    },
  },
  {
    id: "vigilia",
    label: "Cena 3: Quatro da Manhã",
    startSec: 23.32,
    endSec: 34.92,
    background: "corridor",
    alertMode: true,
    audioCue: "[gasps]",
    talkingRanges: [
      [23.32, 29.28],
      [30.28, 34.48],
    ],
    subtitle: "",
    beats: {
      clock: 26.24,
      clickFlash: 27.67,
      airlockAlert: 30.28,
    },
  },
  {
    id: "camera",
    label: "Cena 4: A Câmera Externa (CCTV)",
    startSec: 34.92,
    endSec: 45.35,
    background: "control-room",
    alertMode: false,
    audioCue: "",
    talkingRanges: [
      [34.92, 37.36],
      [37.55, 41.28],
      [41.58, 42.4],
      [42.72, 44.48],
    ],
    subtitle: "",
    beats: {
      cctvCut: 37.55,
      silhouetteReveal: 39.39,
      waveZoom: 42.72,
    },
  },
  {
    id: "zoom",
    label: "Cena 5: O Zoom (CCTV 4X)",
    startSec: 45.35,
    endSec: 53.43,
    background: "control-room",
    alertMode: true,
    audioCue: "[inhales deeply]",
    talkingRanges: [
      [45.35, 47.88],
      [48.01, 49.12],
      [49.4, 52.56],
    ],
    subtitle: "",
    beats: {
      zoomIn: 45.49,
      freezeStart: 46.78,
      freezeEnd: 48.01,
      mugHighlight: 50.54,
    },
  },
  {
    id: "reflexo",
    label: "Cena 6: O Reflexo no Monitor",
    startSec: 53.43,
    endSec: 64.15,
    background: "control-room",
    alertMode: true,
    audioCue: "[nervous] ... [whispering]",
    talkingRanges: [
      [53.43, 57.6],
      [57.64, 58.96],
      [59.35, 59.93],
      [60.15, 63.53],
    ],
    subtitle: "",
    beats: {
      helenaFocus: 55.73,
      stareBeat: 57.64,
      whisperBeat: 60.15,
    },
  },
  {
    id: "loop",
    label: "Cena 7: Loop — Visor Rachado",
    startSec: 64.15,
    endSec: 70.73,
    background: "control-room",
    alertMode: true,
    audioCue: "[chuckles nervously]",
    talkingRanges: [
      [64.15, 66.73],
      [66.97, 69.13],
      [69.16, 70.73],
    ],
    subtitle: "",
    beats: {
      crackSnap: 65.75,
      finalPush: 66.97,
    },
  },
];
