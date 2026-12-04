---
trigger: model_decision
description: >-
  Workflow automático para criar novos episódios do canal Diário de Kepler
  sempre que o usuário pedir "Crie o Episódio X" ou solicitar um novo episódio.
---

# Workflow Automático — Criação de Episódios (`Diário de Kepler`)

Sempre que o usuário pedir **"Crie o Episódio X"** (ou variação equivalente, como "Faça o Ep X", "Próximo episódio"), siga rigorosamente os passos abaixo na ordem, respeitando `LORE.md` e a **pausa obrigatória de aprovação antes de gerar o áudio na ElevenLabs**.

---

## Passo 1 — Contexto e Continuidade
1. Leia `LORE.md` para respeitar estilo visual, personagens, cenários/props existentes, regras de roteiro e linha do tempo.
2. Leia o episódio anterior (`src/data/ep{X-1}Scenes.ts` e, se existir, `scripts/ep{X-1}-roteiro.txt`) para manter continuidade direta dos eventos, do número do dia em Kepler-9 e dos mistérios em aberto.

---

## Passo 2 — Roteiro Completo + Aprovação Obrigatória (`scripts/epX-roteiro.txt`)
1. Escreva o roteiro completo otimizado para retenção em Reels/TikTok/Shorts:
   - **Duração e densidade:** **65 a 75 segundos** (~**155 a 180 palavras**), construindo suspense real sem encher linguiça.
   - **Formato:** Diário de bordo em 1ª pessoa, dividido em **6 a 7 cenas** fáceis de animar em 2D no Remotion.
   - **Gancho imediato (Regra do Segundo Zero):**
     - **Nunca** comece o texto falado com *"Dia X em Kepler-9"* (coloque o dia e o planeta **apenas no HUD visual do topo**).
     - **Zero pausas, suspiros ou tags de emoção antes da primeira palavra** do episódio.
     - A primeira frase deve entrar direto no conflito/mistério em **no máximo 8 palavras**.
   - **Detalhes sensoriais e micro-tensão:** Inclua estímulos concretos que ajudem a imaginar a cena (casco estalando, cheiro de ozônio/ferro, luz de emergência falhando, clique seco no silêncio, reflexo escuro no monitor).
   - **Escalada de terror leve com Eleven v3:** Construa o suspense em camadas (vigília → evidência estranha → zoom/revelação) usando tags de emoção compatíveis com `eleven_v3` no meio das falas (ex.: `[nervous]`, `[sighs]`, `[gasps]`, `[inhales deeply]`, `[whispering]`, `[chuckles nervously]`).
   - **Engajamento + Loop perfeito:** Termine com frase ou pergunta de impacto que estimule teorias nos comentários e emende naturalmente na primeira frase do episódio.
2. Mantenha os cabeçalhos de cena/tempo no formato `[0:00 - 0:09 | Cena 1: ...]` e as tags de emoção entre colchetes — o `scripts/gerar_audio.py` remove apenas os cabeçalhos de tempo/cena, preserva as tags de emoção para a ElevenLabs `eleven_v3` e filtra automaticamente as tags para que não apareçam nas legendas.
3. Salve o roteiro em `scripts/epX-roteiro.txt`.
4. **REGRA OBRIGATÓRIA DE CRÉDITOS (PARAR E AGUARDAR):** Mostre o roteiro completo ao usuário e **aguarde o "ok" dele antes de executar `scripts/gerar_audio.py`**, para nunca gastar créditos da ElevenLabs sem aprovação prévia.

---

## Passo 3 — Geração de Áudio (ElevenLabs `eleven_v3`) e Timings
1. **Somente após o "ok" do usuário**, execute **uma única vez**:
   ```bash
   python scripts/gerar_audio.py scripts/epX-roteiro.txt epX
   ```
   - Configuração padrão em `scripts/gerar_audio.py`: `MODEL_ID = "eleven_v3"`, `LIMPAR_TAGS_COLCHETES = False`, `voice_settings: { stability: 0.30, similarity_boost: 0.75 }`.
   - Gera `public/audio/epX.mp3` e `scripts/epX-timings.json` (já com as tags entre colchetes filtradas dos `segments`).
2. Leia `scripts/epX-timings.json` para obter:
   - `firstWordStartSec`: início exato da primeira palavra falada (para iniciar o áudio sem silêncio inicial).
   - `totalDurationSec`: duração total real do áudio.
   - `segments`: tempos por palavra (`text`, `startSec`, `endSec`) para preencher `startSec`, `endSec`, `talkingRanges`, `beats` e alimentar as legendas dinâmicas.

---

## Regras Obrigatórias de Retenção e Segundo Zero (0:00)
1. **Zero silêncio no início:** Inicie o `<Audio>` com `startFrom={Math.round(firstWordStartSec * 30)}` (via `EP{X}_AUDIO_START_FRAME`) e ajuste a duração efetiva para `EP{X}_DURATION_SEC = totalDurationSec - firstWordStartSec` e `EP{X}_DURATION_FRAMES = Math.ceil(EP{X}_DURATION_SEC * 30)`.
2. **Frame 0 já no auge da cena:**
   - **Nunca comece com a sala vazia** esperando o personagem entrar. No frame 0, o personagem já deve estar em cena, grande e em destaque, com expressão compatível com o suspense (`'scared'` ou `'sad'`, nunca sorrindo).
   - **Nunca use fade-in** na Cena 1 nem no primeiro bloco de legenda. Abra o frame 0 com alto contraste, movimento imediato (`spring` zoom ou tremor de câmera) e um card de gancho de **2 a 4 palavras** nos primeiros **1,5 segundos**.
3. **Tela cheia 9:16 real (sem tarjas pretas):** Use `BackgroundBase`, `AlertLighting`, `CctvOverlay` e `VisorCrack` com `layout="vertical"` preenchendo **100% da tela `1080x1920`**, com personagens grandes (`size ~740–840`) e próximos da câmera.
4. **Nada de tela parada:** A cada **2 a 3 segundos** deve haver uma mudança visual clara (zoom, corte/pan, tremor de câmera, falha de luz ou entrada/animação de prop).
5. **Literalidade visual:** Todo elemento-chave citado no roteiro (pegadas, painel de senha, bateria caindo, relógio, tela CCTV, reflexo, visor rachado, etc.) deve ser desenhado em SVG no estilo 2D Flat Vector (`#1a1a1a`, traço `4px`) e animado em cena.
6. **Legendas dinâmicas curtas (`DynamicSubtitles`):** Blocos de **2 a 4 palavras** no terço inferior (`bottom={320}`), fonte bold grande, contorno preto grosso, sem fade-in no 1º bloco, destaque em **amarelo (`#FACC15`)** na palavra ativa e **vermelho (`#EF4444`)** nos intervalos de `EP{X}_HORROR_RANGES`, sincronizadas por `scripts/epX-timings.json` com `timeOffsetSec={EP{X}_FIRST_WORD_START_SEC}`.

---

## Passo 4 — Dados, Cenas e Composição (`src/data/epXScenes.ts` + `src/EpisodioX.tsx`)
1. Crie `src/data/epXScenes.ts` seguindo o padrão atual de `src/data/ep2Scenes.ts`, importando diretamente `../../scripts/epX-timings.json`:
   - `EP{X}_FPS = 30`, `EP{X}_WORDS = epXTimings.segments`, `EP{X}_FIRST_WORD_START_SEC`, `EP{X}_AUDIO_START_FRAME`, `EP{X}_DURATION_SEC`, `EP{X}_DURATION_FRAMES`.
   - `EP{X}_AUDIO = "audio/ep{X}.mp3"`, `EP{X}_AMBIENT = "audio/ambiente.mp3"`, `EP{X}_AMBIENT_VOLUME = 0.15`.
   - `EP{X}_HORROR_RANGES` e `EP{X}_SCENES` com `startSec`, `endSec`, `background`, `alertMode`, `audioCue`, `talkingRanges` (boca fechada nas pausas), `subtitle: ""` e `beats`.
2. Reutilize os componentes existentes em `src/components/` (`Astronaut`, `BackgroundBase`, `AlertLighting`, `DynamicSubtitles` e props existentes) e helpers de `src/episodio1/helpers.tsx`.
   - **Regra de novos assets:** Crie no máximo **1 ou 2 props novos** em `src/components/Props.tsx` apenas se a história realmente exigir, mantendo o estilo 2D Flat Vector (`#1a1a1a`, `4px`, cores chapadas).
3. Crie `src/episodioX/scenes.tsx` e `src/EpisodioX.tsx` em **tela cheia 9:16 (`1080x1920`, `30fps`)** usando `<Sequence>` por cena, `interpolate()` para movimento/pan, `spring()` para impactos/zooms, `getStaticFiles()` para carregar `public/audio/epX.mp3` (e `ambiente.mp3` em loop com volume `0.15`), `<Audio startFrom={EP{X}_AUDIO_START_FRAME} />` e `<DynamicSubtitles bottom={320} />`.

---

## Passo 5 — Registro no Remotion e Validação (`src/Root.tsx`)
1. Registre `<Composition id="EpisodioX" ... />` em `src/Root.tsx` com `width={1080}`, `height={1920}`, `fps={EP{X}_FPS}` e `durationInFrames={EP{X}_DURATION_FRAMES}`.
2. Valide o projeto com `npx tsc --noEmit` e `npx eslint src` para garantir zero erros de tipo ou lint.

---

## Passo 6 — Atualizar a Continuidade (`LORE.md`)
1. Adicione o resumo do **Episódio X** na seção **5. Linha do Tempo dos Episódios** de `LORE.md` (dia, duração real, áudio, resumo dos eventos e ganchos abertos).
2. Caso tenha criado algum prop ou personagem novo, documente-o também nas seções **2** ou **3** de `LORE.md`.

---

## Passo 7 — Texto de Publicação (`scripts/epX-post.txt`)
Crie `scripts/epX-post.txt` pronto para copiar e colar no **TikTok** e **YouTube Shorts** contendo:
1. **Legenda curta (máx. 3 linhas):**
   - **Linha 1 (Gancho):** Frase curta de suspense visível antes do *"ver mais"*, sem spoiler do final.
   - **Linha 2 (Gatilho de comentários):** Pergunta direta incentivando teorias.
   - **Linha 3 (CTA leve):** Chamada rápida para seguir e acompanhar o próximo dia em Kepler-9.
2. **Hashtags estratégicas (5 a 7 no total):** Misturando nicho (`#ficcaocientifica`, `#scifi`, `#animacao2d`, `#terrorcosmico`, `#suspense`), descoberta (`#historiascurtas`, `#espaco`) e a tag da série (`#diariodekepler`).
3. **Comentário fixado (Bônus de retenção):** Sugestão de 1º comentário apontando um detalhe visual sutil da animação para incentivar rewatch.
4. **Título curto para YouTube Shorts (até 60 caracteres):** Título forte e direto para publicação no Shorts.
