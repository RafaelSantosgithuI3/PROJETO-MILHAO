import type { Ep1Scene } from "./ep1Scenes";

/**
 * ROTEIRO E SINCRONIA DO EPISÓDIO 3 (DIA 16)
 * ------------------------------------------
 * Tempos reais extraídos de `scripts/ep3-timings.json` (totalDurationSec: 65.55s).
 */

export const EP3_FPS = 30;
export const EP3_DURATION_SEC = 65.55;
export const EP3_DURATION_FRAMES = Math.ceil(EP3_DURATION_SEC * EP3_FPS); // 1967 frames

export const EP3_AUDIO = "audio/ep3.mp3";
export const EP3_AMBIENT = "audio/ambiente.mp3";
export const EP3_AMBIENT_VOLUME = 0.15;

export type Ep3SceneId =
  | "gancho"
  | "perrengue"
  | "busca"
  | "virada"
  | "choque"
  | "terror"
  | "loop";

export type Ep3Scene = Omit<Ep1Scene, "id"> & {
  id: Ep3SceneId;
};

export const EP3_SCENES: Ep3Scene[] = [
  {
    id: "gancho",
    label: "Cena 1: Gancho",
    startSec: 0,
    endSec: 10.88,
    background: "control-room",
    alertMode: true,
    audioCue: "[exhales sharply]",
    talkingRanges: [
      [0.1, 6.7],
      [6.94, 10.65],
    ],
    subtitle: [
      {
        text: "Dia 16 em Kepler-9: a energia caiu, e no escuro eu ouvi três respirações na sala.",
        startSec: 0.1,
        endSec: 6.94,
      },
      {
        text: "O problema é que a nossa base só tem dois tripulantes.",
        startSec: 6.94,
        endSec: 10.88,
      },
    ],
    beats: {
      title: 0.2,
      twoCrew: 6.94,
    },
  },
  {
    id: "perrengue",
    label: "Cena 2: Perrengue",
    startSec: 10.88,
    endSec: 19.9,
    background: "window-storm",
    alertMode: true,
    audioCue: "[sighs]",
    talkingRanges: [
      [10.88, 13.15],
      [13.38, 19.65],
    ],
    subtitle: [
      {
        text: "A bateria zerou de madrugada.",
        startSec: 10.88,
        endSec: 13.38,
      },
      {
        text: "O ar gelado assobiava pelos dutos, fazendo o metal estalar enquanto a luz vermelha falhava no teto.",
        startSec: 13.38,
        endSec: 19.9,
      },
    ],
    beats: {
      batteryZero: 11.2,
      coldAir: 14.5,
    },
  },
  {
    id: "busca",
    label: "Cena 3: A Busca",
    startSec: 19.9,
    endSec: 30.1,
    background: "corridor",
    alertMode: true,
    audioCue: "[tense]",
    talkingRanges: [
      [19.9, 24.5],
      [24.76, 29.85],
    ],
    subtitle: [
      {
        text: "Peguei uma lanterna e atravessei o corredor cheirando a ferro e café frio.",
        startSec: 19.9,
        endSec: 24.76,
      },
      {
        text: "A Dra. Helena não respondia no rádio, mas passos leves me seguiam de perto.",
        startSec: 24.76,
        endSec: 30.1,
      },
    ],
    beats: {
      footsteps: 26.5,
    },
  },
  {
    id: "virada",
    label: "Cena 4: A Virada",
    startSec: 30.1,
    endSec: 41.54,
    background: "control-room",
    alertMode: true,
    audioCue: "[surprised]",
    talkingRanges: [
      [30.1, 35.15],
      [35.42, 41.25],
    ],
    subtitle: [
      {
        text: "Na sala de controle, o monitor biométrico acendeu sozinho com um bipe agudo.",
        startSec: 30.1,
        endSec: 35.42,
      },
      {
        text: "A tela mostrava os sinais vitais da colônia — e os batimentos estavam completamente errados.",
        startSec: 35.42,
        endSec: 41.54,
      },
    ],
    beats: {
      monitorOn: 32.0,
      wrongPulse: 37.5,
    },
  },
  {
    id: "choque",
    label: "Cena 5: O Choque",
    startSec: 41.54,
    endSec: 51.41,
    background: "control-room",
    alertMode: true,
    audioCue: "[inhales deeply] ... [long pause]",
    talkingRanges: [
      [41.54, 46.85],
      [47.15, 51.15],
    ],
    subtitle: [
      {
        text: "Tinha dois pulsos com o meu nome: um dentro da sala, outro do lado de fora.",
        startSec: 41.54,
        endSec: 47.15,
      },
      {
        text: "E o sinal da Dra. Helena marcava zero... há quatro dias.",
        startSec: 47.15,
        endSec: 51.41,
      },
    ],
    beats: {
      zeroBpm: 47.15,
    },
  },
  {
    id: "terror",
    label: "Cena 6: O Terror Leve",
    startSec: 51.41,
    endSec: 60.65,
    background: "control-room",
    alertMode: true,
    audioCue: "[nervous] ... [long pause] [whispering]",
    talkingRanges: [
      [51.41, 54.9],
      [55.17, 60.4],
    ],
    subtitle: [
      {
        text: "O cheiro de café ficou forte atrás do meu pescoço.",
        startSec: 51.41,
        endSec: 55.17,
      },
      {
        text: "Alguém encostou no meu ombro e sussurrou: não olha pra tela, olha pra janela.",
        startSec: 55.17,
        endSec: 60.65,
      },
    ],
    beats: {
      helenaBehind: 52.0,
      whisper: 55.5,
      lookWindow: 58.6,
    },
  },
  {
    id: "loop",
    label: "Cena 7: Loop",
    startSec: 60.65,
    endSec: 65.55,
    background: "control-room",
    alertMode: true,
    audioCue: "[chuckles nervously]",
    talkingRanges: [[60.65, 65.55]],
    subtitle: [
      {
        text: "Se a Helena morreu há quatro dias... quem é que está respirando comigo no...",
        startSec: 60.65,
        endSec: 65.55,
      },
    ],
    beats: {
      questionBadge: 61.5,
    },
  },
];
