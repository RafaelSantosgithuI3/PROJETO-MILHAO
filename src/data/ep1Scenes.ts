import type { BackgroundVariant } from "../components/BackgroundBase";

/**
 * ROTEIRO E SINCRONIA DO EPISÓDIO 1
 * ---------------------------------
 * Todos os tempos estão em SEGUNDOS ABSOLUTOS do áudio (ex.: 27.5 = 0:27.5).
 * Para ajustar a sincronia, mexa só neste arquivo:
 *  - startSec / endSec   → início e fim de cada cena
 *  - talkingRanges       → intervalos em que a boca do narrador mexe
 *  - subtitle            → legendas com tempos exatos
 *  - beats               → momentos-chave da animação (zoom, rádio tocando, etc.)
 *  - alertFromSec        → liga o alertMode no meio da cena
 *  - backgroundChanges   → troca o cenário no meio da cena
 *
 * Obs.: se houver um pequeno vão entre o endSec de uma cena e o startSec da
 * próxima (ex.: 8.9 → 9.0), a cena anterior continua na tela até a próxima
 * começar, para nunca aparecer quadro preto.
 */

export const EP1_FPS = 30;
export const EP1_DURATION_SEC = 55; // 1650 frames

/** Áudio principal. Se não existir, tenta os fallbacks na ordem. */
export const EP1_AUDIO = "audio/ep1.mp3";
export const EP1_AUDIO_FALLBACKS = ["audio/ep1-voz.mp3"];
/** Trilha ambiente opcional (só toca se o arquivo existir em public/). */
export const EP1_AMBIENT = "audio/ambiente.mp3";
export const EP1_AMBIENT_VOLUME = 0.15;

export type SceneId = "gancho" | "perrengue" | "virada" | "terror" | "loop";

export type SubtitleCue = {
  text: string;
  startSec: number;
  endSec: number;
};

export type Ep1Scene = {
  id: SceneId;
  label: string;
  startSec: number;
  endSec: number;
  background: BackgroundVariant;
  alertMode: boolean;
  /** Se definido, o alertMode liga a partir deste segundo. */
  alertFromSec?: number;
  /** Trocas de cenário dentro da cena. */
  backgroundChanges?: { atSec: number; background: BackgroundVariant }[];
  /** Direção de voz do roteiro (apenas referência, não aparece no vídeo). */
  audioCue?: string;
  /** Intervalos [início, fim] em que o narrador está falando (boca mexendo). */
  talkingRanges: [number, number][];
  /**
   * string → quebrada em frases e distribuída proporcionalmente na cena;
   * array  → tempos exatos por legenda.
   */
  subtitle: string | SubtitleCue[];
  /** Momentos-chave em segundos absolutos do áudio. */
  beats: Record<string, number>;
};

export const EP1_SCENES: Ep1Scene[] = [
  {
    id: "gancho",
    label: "Gancho",
    startSec: 0,
    endSec: 8.9,
    background: "control-room",
    alertMode: false,
    audioCue: "[exhales sharply]",
    talkingRanges: [[1.2, 8.0]],
    subtitle: [
      {
        text: "Dia 14 na colônia de Kepler-9. O oxigênio está em 100%, mas ninguém na base consegue dormir.",
        startSec: 1.2,
        endSec: 8.9,
      },
    ],
    beats: {
      walkEnd: 2.0, // narrador termina de entrar na sala
      title: 1.2, // selo "DIA 14 · KEPLER-9"
      oxygen: 3.6, // selo "O₂ 100%"
      noSleep: 5.6, // fica triste + zoom no rosto
    },
  },
  {
    id: "perrengue",
    label: "O Perrengue",
    startSec: 9,
    endSec: 22.9,
    background: "window-storm",
    alertMode: false,
    audioCue: "[exhales sharply]",
    talkingRanges: [[10.2, 22.0]],
    subtitle: [
      {
        text: "A tempestade de poeira de ferro derrubou nossas antenas há três dias. Lá fora faz menos 80 graus.",
        startSec: 10,
        endSec: 16,
      },
      {
        text: "A radiação frita qualquer traje em dez minutos. Nada sobrevive naquela superfície.",
        startSec: 16,
        endSec: 22.9,
      },
    ],
    beats: {
      antennas: 12.0, // selo "ANTENAS: OFFLINE"
      temperature: 14.6, // selo "-80 °C"
      sad: 16.0, // expressão muda de 'normal' para 'sad'
      radiation: 16.6, // selo "RADIAÇÃO: 10 MIN"
      nothingSurvives: 19.5, // aproximação lenta da janela
    },
  },
  {
    id: "virada",
    label: "A Virada",
    startSec: 23,
    endSec: 34.9,
    background: "control-room",
    alertMode: false,
    alertFromSec: 27,
    audioCue: "[surprised]",
    talkingRanges: [[23.5, 34.0]],
    subtitle: [
      {
        text: "Pelo menos era o que os sensores diziam... até ontem às três da manhã. O rádio da comporta externa tocou.",
        startSec: 23,
        endSec: 28,
      },
      {
        text: "Era a voz da Dra. Helena pedindo para abrir a porta, dizendo que o visor dela tinha rachado.",
        startSec: 28,
        endSec: 34.9,
      },
    ],
    beats: {
      threeAM: 25.0, // selo "03:00"
      radioRing: 27.0, // rádio pisca + narrador vira para o rádio + zoom de susto
      helenaVoice: 28.5, // câmera vai para o rádio
    },
  },
  {
    id: "terror",
    label: "O Terror Leve",
    startSec: 35,
    endSec: 48.9,
    background: "corridor",
    alertMode: true,
    backgroundChanges: [{ atSec: 40, background: "control-room" }],
    audioCue: "[inhales deeply] ... [long pause]",
    talkingRanges: [
      [36.0, 40.0],
      [42.5, 48.0],
    ],
    subtitle: [
      {
        text: "Eu corri para o painel de controle, pronto para destravar a comporta.",
        startSec: 36,
        endSec: 40,
      },
      {
        text: "Mas congelei quando olhei para o lado. A Helena estava bem ali, tomando café e me encarando em silêncio.",
        startSec: 42.5,
        endSec: 48.9,
      },
    ],
    beats: {
      runStart: 36.0, // começa a correr
      runEnd: 40.0, // para de repente, vira para a esquerda, 'scared'
      helena: 42.5, // câmera revela a Helena com o café
      stare: 44.3, // zoom na Helena encarando
      release: 46.8, // zoom de susto volta para o narrador
    },
  },
  {
    id: "loop",
    label: "Loop",
    startSec: 49,
    endSec: 55,
    background: "control-room",
    alertMode: true,
    audioCue: "[chuckles nervously]",
    talkingRanges: [[49.0, 55.0]],
    subtitle: [
      {
        text: "A voz no rádio começou a rir... e é por isso que, hoje, no...",
        startSec: 49,
        endSec: 55,
      },
    ],
    beats: {
      laugh: 49.2, // rádio treme rindo + "HA!"
    },
  },
];

// ---------- Helpers de tempo ----------

export const secToFrame = (sec: number, fps: number = EP1_FPS) =>
  Math.round(sec * fps);

export type SceneTiming = Omit<Ep1Scene, "id">;

/** Frame de um beat, relativo ao início da cena (para usar dentro da <Sequence>). */
export const beatFrame = (scene: SceneTiming, key: string, fps: number = EP1_FPS) => {
  const sec = scene.beats[key] ?? (scene.startSec + scene.endSec) / 2;
  return Math.round((sec - scene.startSec) * fps);
};

/** Segundo absoluto do áudio a partir do frame local da cena. */
export const absSec = (scene: SceneTiming, localFrame: number, fps: number = EP1_FPS) =>
  scene.startSec + localFrame / fps;

/** O narrador está falando neste frame? */
export const isTalkingAt = (scene: SceneTiming, localFrame: number, fps: number = EP1_FPS) => {
  const t = absSec(scene, localFrame, fps);
  return scene.talkingRanges.some(([a, b]) => t >= a && t < b);
};

/** alertMode efetivo neste frame. */
export const alertAt = (scene: SceneTiming, localFrame: number, fps: number = EP1_FPS) =>
  scene.alertFromSec !== undefined
    ? absSec(scene, localFrame, fps) >= scene.alertFromSec
    : scene.alertMode;

/** Cenário efetivo neste frame. */
export const backgroundAt = (
  scene: SceneTiming,
  localFrame: number,
  fps: number = EP1_FPS,
): BackgroundVariant => {
  const t = absSec(scene, localFrame, fps);
  return (scene.backgroundChanges ?? [])
    .filter((c) => t >= c.atSec)
    .reduce<BackgroundVariant>((_, c) => c.background, scene.background);
};
