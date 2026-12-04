# Diário de Kepler — Bíblia do Projeto (`LORE.md`)

Documento vivo de continuidade, estilo visual, catálogo de assets e regras de roteiro do canal **Diário de Kepler**.

---

## 1. Estilo Visual e Especificações Técnicas

- **Estilo de arte:** 2D Flat Vector / OverSimplified — traços limpos, cores chapadas, formas geométricas simples, cabeças ovais, olhos de pontinho preto (`#1a1a1a`) e sobrancelhas expressivas.
- **Contornos:** `#1a1a1a` com `strokeWidth: 4` (`strokeLinejoin="round"`, `strokeLinecap="round"`), centralizados em `src/components/style.ts`.
- **Formato do vídeo:** Vertical **tela cheia 9:16 real (`1080x1920`, `30fps`, sem tarjas pretas)** usando `layout="vertical"` em `BackgroundBase`, `AlertLighting`, `CctvOverlay` e `VisorCrack`, com personagens grandes e próximos da câmera (`size ~740–840`). *(Nota: `Episodio1` e `Episodio3` ainda usam o palco antigo `1920x1080` letterboxed; a partir do `Episodio2` refeito, o padrão oficial é 9:16 tela cheia.)*
- **Legendas (`src/components/DynamicSubtitles.tsx`):** Estilo TikTok — blocos curtos de **2 a 4 palavras por vez** no terço inferior (`bottom: 320px`, acima da barra do TikTok), fonte bold (`Arial Black`), caixa alta, branca (`#ffffff`) com contorno preto grosso, sem fade-in no bloco inicial e destaque palavra a palavra em amarelo (`#FACC15`) ou vermelho (`#EF4444`) no terror.
- **Animação padrão:**
  - `interpolate()` para deslocamentos no eixo X (entrada/saída de personagens) e movimentos de câmera/pan.
  - `spring()` para zooms rápidos de susto/destaque no rosto (`punch()`) e selos/badges (`Badge`) estilo OverSimplified.
  - Sincronia de boca controlada exclusivamente por `talkingRanges: [startSec, endSec][]` em cada cena (boca fechada durante pausas, suspiros e silêncios).
  - Áudio principal em `public/audio/epX.mp3` e trilha ambiente opcional em `public/audio/ambiente.mp3` (`volume={0.15}`, `loop`).

---

## 2. Personagens

Todos usam o componente `Astronaut` (`src/components/Astronaut.tsx`), com animações de caminhada (`isWalking`), fala a cada 4 frames (`isTalking`), espelhamento (`facing: 'left' | 'right'`), capacete opcional (`hasHelmet`) e gota de suor azul animada na expressão `'scared'`.

### Narrador (Protagonista)
- **Papel:** Tripulante da colônia em Kepler-9 que grava o diário de bordo.
- **Visual:**
  - `suitColor`: `#f28c28` (laranja — constante `NARRATOR_SUIT`).
  - `hairStyle`: `'short'` (castanho escuro `#3b2a20`, padrão).
  - `eyelashes`: `false`.
  - `hasHelmet`: `false` dentro da base (pode usar `true` em cenas externas/comporta).

### Dra. Helena
- **Papel:** Colega de base, figura central do mistério iniciado no Episódio 1 (uma voz idêntica à dela pediu socorro do lado de fora pelo rádio enquanto ela estava dentro da sala de controle tomando café em silêncio).
- **Visual (preset `HELENA` em `src/episodio1/helpers.tsx`):**
  - `suitColor`: `#6D28D9` (roxo).
  - `suitDetailColor`: `#4C1D95` (roxo escuro — pernas e cinto).
  - `suitAccentColor`: `#DDD6FE` (lilás claro — faixas nos braços).
  - `hairStyle`: `'shoulder-length'` (cabelo na altura dos ombros, duas camadas: atrás + franja/mechas laterais).
  - `hairColor`: `#2D1B14` (castanho escuro).
  - `eyelashes`: `true` (cílios sutis + sobrancelhas mais finas).
  - `hasHelmet`: `false`.

---

## 3. Catálogo de Cenários e Props (`src/components/`)

### Cenários (`BackgroundBase.tsx`)
Componente `BackgroundBase` (props: `variant`, `alertMode?`, `showAntenna?`, `separateAlertLayer?`) + `AlertLighting` (camada de luz vermelha pulsante e vinheta renderizada por cima dos personagens quando `separateAlertLayer` é `true`):

| `variant` | Descrição |
|---|---|
| `control-room` | Sala de controle reforçada: janela panorâmica chanfrada com parafusos, céu escuro alienígena com estrelas/luas, poeira vermelha em 3 camadas de parallax e antena quebrada lá fora; console inclinado com botões luminosos, alavancas e 3 monitores ativos (`O₂: 100%`, `TEMPESTADE / RAD` animado, `SINAL: OFFLINE` piscando); cabos no teto, tubulações laterais, painel elétrico com faixa de alerta e luz de emergência no teto. |
| `corridor` | Corredor metálico em perspectiva com faixas amarelas no chão/paredes, canos laterais, luzes de teto e escotilha redonda ao fundo mostrando o exterior de Kepler-9. |
| `window-storm` | Janelão panorâmico de 3 painéis com tempestade intensa de poeira vermelha, rajadas de vento e a antena quebrada em destaque do lado de fora. |

### Props (`Props.tsx`)

| Componente | Props principais | Descrição |
|---|---|---|
| `IntercomRadio` | `isBlinking?`, `blinkInterval?`, `color?`, `size?` | Rádio/intercomunicador de parede com antena, grade e LED vermelho que pisca (velocidade configurável via `blinkInterval`). |
| `CoffeeMug` | `color?`, `size?` | Caneca de café com faixa decorativa e fumacinha animada subindo em loop. |
| `OxygenTank` | `color?`, `level?`, `size?` | Cilindro verde de `O₂` com válvula amarela e manômetro com ponteiro ajustável (`0..1`). |
| `BrokenAntenna` / `BrokenAntennaGraphic` | `size?` / `seed?` | Torre de antena parabólica metálica partida e tombada, prato entortado, luz de aviso, fios coloridos balançando com o vento (`Math.sin(frame * 0.25)`) e faíscas elétricas amarelas/azuis periódicas. |
| `DustFootprints` | `size?` | Conjunto de pegadas de bota marcadas com poeira vermelha de ferro no chão da base. |
| `SecurityTablet` | `mode?` (`'silhouette' \| 'zoom'`), `timestamp?`, `size?` | Tablet de segurança com HUD `REC · CAM-EXT` piscando; exibe a silhueta acenando na tempestade ou o zoom 4.0x no rosto sorrindo com a caneca branca da Dra. Helena. |
| `BiometricMonitor` | `highlightHelena?`, `size?` | Monitor biométrico de sinais vitais com ondas ECG animadas (`01. NARRADOR (INT)`, `02. NARRADOR (EXT)` e `03. DRA. HELENA: 0 BPM · HÁ 4 DIAS` piscando em vermelho). |
| `DoorKeypad` | `locked?`, `size?` | Painel de senha da comporta com visor verde `TRANCADA` ou vermelho piscante `ABERTA` e teclado numérico. |
| `BatteryPanel` | `percent`, `size?` | Painel de energia da base com barra segmentada e porcentagem animada (pisca em vermelho quando ≤ 20%). |
| `DigitalClock` | `time?`, `color?`, `size?` | Relógio digital retrô de parede com dois pontos piscando (ex.: `04:00`). |
| `CctvOverlay` | `cameraLabel?`, `timestamp?`, `zoomLabel?`, `frozen?` | Moldura de monitor CCTV `1920x1080` com scanlines, ruído/chuvisco animado, `CAM-01 • REC` piscando e HUD `ZOOM 4X`. |
| `VisorCrack` | `progress?` | Rachadura SVG multi-ramificada que trinca progressivamente sobre o visor/tela (`0..1`). |
| `DynamicSubtitles` (`DynamicSubtitles.tsx`) | `words`, `top`, `horrorRanges?` | Legendas dinâmicas curtas (3–5 palavras) sincronizadas palavra a palavra via `epX-timings.json`, destacando a palavra ativa em `#FACC15` ou `#EF4444` no terror. |

---

## 4. Regras de Roteiro

1. **Duração e densidade:** Entre **65 e 75 segundos** (cerca de **155 a 180 palavras**), desenvolvendo bem o suspense antes da revelação, sem encher linguiça.
2. **Formato:** Diário de bordo narrado em primeira pessoa, dividido em **6 a 7 cenas** fáceis de animar em 2D no Remotion. O dia e o planeta (`DIA X · KEPLER-9`) aparecem apenas no HUD visual do topo.
3. **Gancho imediato no segundo zero (0:00):** Nunca começar o texto falado com *"Dia X em Kepler-9"* nem com pausas/suspiros antes da primeira palavra. Abrir direto no conflito/mistério (**máximo de 8 palavras**), sem fade-in do preto e com card de gancho de 2 a 4 palavras nos primeiros 1,5s.
4. **Detalhes sensoriais e micro-tensão:** Priorizar sensações concretas (metal estalando, cheiro de ozônio/ferro, luz de emergência falhando, cliques no silêncio, reflexo escuro no monitor) em vez de apenas relatar fatos.
5. **Escalada de terror leve:** Construir o clímax progressivamente e valorizar a pausa dramática (`[long pause]`, `[whispering]`) antes da revelação principal (arrepio psicológico/absurdo, sem gore).
6. **Engajamento + Loop perfeito:** Fechar com uma frase ou pergunta de impacto que incentive comentários/teorias e emende perfeitamente na primeira frase do áudio.
7. **Marcações de narração:** Manter tempos estimados e tags de interpretação entre colchetes (`[0:00 - 0:09 | Cena 1: ...]`, `[exhales sharply]`, `[surprised]`, `[inhales deeply]`, `[long pause]`, `[whispering]`, `[chuckles nervously]`) compatíveis com `scripts/gerar_audio.py`, refletindo todas as pausas nos `talkingRanges`.

---

## 5. Linha do Tempo dos Episódios

### Episódio 1 — Dia 14: A Voz na Comporta (`src/data/ep1Scenes.ts`)
- **Duração:** 55s (1650 frames) | **Áudio:** `public/audio/ep1.mp3`
- **Resumo:** No **Dia 14** na colônia de Kepler-9, o oxigênio está em 100%, mas ninguém consegue dormir. Uma tempestade de poeira de ferro derrubou as antenas há três dias; lá fora faz -80 °C e a radiação frita qualquer traje em 10 minutos — nada sobrevive na superfície. Porém, na madrugada anterior (às 03:00), o rádio da comporta externa tocou com a voz da **Dra. Helena** pedindo para abrir a porta porque seu visor havia rachado. O narrador correu para o painel de controle para destravar a comporta, mas congelou ao olhar para o lado: a verdadeira Dra. Helena estava bem ali dentro da sala, tomando café e encarando-o em silêncio. Então, a voz no rádio começou a rir.
- **Ganchos abertos para continuidade:**
  - O que (ou quem) está do lado de fora imitando a voz da Dra. Helena?
  - Por que a Dra. Helena não falou nada e ficou apenas encarando em silêncio?
  - As antenas continuam derrubadas (sem contato com a Terra) e a tempestade de poeira de ferro persiste.

### Episódio 2 — Dia 15: A Câmera da Comporta (`src/data/ep2Scenes.ts`)
- **Duração:** 69.06s (2072 frames) | **Áudio:** `public/audio/ep2.mp3` (ElevenLabs) | **Roteiro:** `scripts/ep2-roteiro.txt`
- **Resumo:** No **Dia 15**, o narrador encontra pegadas frescas de poeira vermelha no corredor com cheiro de ozônio, mesmo com o painel da comporta indicando `TRANCADA`. A tempestade faz o casco metálico estalar, as luzes falham e a bateria cai de 24% para 20%. Às `04:00`, um clique seco ecoa no corredor escuro e o alerta dispara: `COMPORTA EXTERNA: ABERTA (3s)`. Ao puxar a gravação `CAM-01` com a **Dra. Helena**, eles veem uma silhueta sem capacete acenando devagar na névoa vermelha. No `ZOOM 4X`, o narrador congela ao reconhecer a si mesmo lá fora, sorrindo calmo com a caneca de café da Helena. Pelo reflexo escuro do monitor, percebe que Helena o encara diretamente e sussurra que ele nunca voltou da última caminhada — e o narrador sente a rachadura no próprio visor.
- **Ganchos abertos para continuidade:**
  - Quem é o "verdadeiro" narrador: o que está dentro da base ou o que está acenando lá fora?
  - O que realmente aconteceu na última caminhada externa (e como o visor dele rachou)?
  - A bateria da base está em 20% com os painéis solares soterrados pela tempestade de ferro.

### Episódio 3 — Dia 16: Zero Batimentos (`src/data/ep3Scenes.ts`)
- **Duração:** 65.55s (1967 frames) | **Áudio:** `public/audio/ep3.mp3` | **Roteiro:** `scripts/ep3-roteiro.txt`
- **Resumo:** No **Dia 16**, a bateria zera de madrugada, a luz de emergência falha e, no escuro, o narrador ouve três respirações na sala — mesmo a base tendo apenas dois tripulantes. Com uma lanterna, ele atravessa o corredor cheirando a ferro e café frio enquanto passos leves o seguem de perto. Na sala de controle, o monitor biométrico acende sozinho mostrando sinais vitais impossíveis: dois pulsos ativos com o nome do narrador (um dentro da sala, outro lá fora) e o sinal da **Dra. Helena** em **0 BPM há quatro dias**. O cheiro de café fica forte atrás do seu pescoço; alguém toca seu ombro e sussurra para não olhar para a tela, mas para a janela.
- **Ganchos abertos para continuidade:**
  - Se a Dra. Helena morreu há 4 dias (antes mesmo do Dia 14), o que está andando pela base com a aparência dela e tomando café?
  - O que está do lado de fora da janela esperando o narrador olhar?
  - Como a colônia sobreviverá sem bateria e com o ar congelando?
