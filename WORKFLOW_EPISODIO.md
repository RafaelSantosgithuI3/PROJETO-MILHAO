# Workflow Automático — Criação de Episódios (`Diário de Kepler`)

Sempre que o usuário pedir **"Crie o Episódio X"** (ou variação equivalente, como "Faça o Ep X", "Próximo episódio"), execute automaticamente os passos abaixo na ordem, **respeitando a pausa obrigatória de aprovação antes de gerar o áudio na ElevenLabs**:

---

## Passo 1 — Contexto e Continuidade
1. Leia [LORE.md](./LORE.md) para respeitar o estilo visual, personagens, cenários/props existentes, regras de roteiro e linha do tempo.
2. Leia o episódio anterior (`src/data/ep{X-1}Scenes.ts` e, se existir, `scripts/ep{X-1}-roteiro.txt`) para dar continuidade direta aos eventos, ao número do dia em Kepler-9 e aos mistérios em aberto.

## Passo 2 — Roteiro Completo + Aprovação Obrigatória (`scripts/epX-roteiro.txt`)
1. Escreva o roteiro completo otimizado para retenção em Instagram Reels e TikTok (seguindo `LORE.md`):
   - **Duração e densidade:** **65 a 75 segundos** (cerca de **155 a 180 palavras**), desenvolvendo bem o suspense antes da revelação, sem encher linguiça.
   - **Formato:** Diário de bordo em primeira pessoa, dividido em **6 a 7 cenas** fáceis de animar em 2D no Remotion. O número do dia e o planeta ("DIA N · KEPLER-9") ficam **apenas no HUD visual do topo** — nunca na primeira frase falada.
   - **Gancho imediato (0–3s):** A primeira frase entra direto no conflito/mistério (**máximo de 8 palavras**), gerando choque imediato e curiosidade — nunca começar com "Dia X em Kepler-9" nem resumindo o episódio anterior.
   - **Detalhes sensoriais e micro-tensão:** Em vez de apenas listar fatos, inclua detalhes que façam o público imaginar a cena (som do metal estalando, cheiro de ozônio/ferro, luz de emergência falhando, cliques no silêncio, reflexo escuro no monitor).
   - **Escalada de terror leve:** Construa o suspense em camadas (ex.: vigília → evidência estranha → zoom/revelação) e dê peso dramático à pausa (`[long pause]`, `[whispering]`) antes da fala/virada mais forte.
   - **Engajamento + Loop perfeito:** Termine com uma frase ou pergunta de impacto que estimule comentários/teorias e emende perfeitamente na primeira frase do episódio.
2. Mantenha todas as marcações de tempo estimadas e emoções entre colchetes (ex.: `[0:00 - 0:09 | Cena 1: ...]`, `[exhales sharply]`, `[long pause]`, `[whispering]`, `[chuckles nervously]`) para compatibilidade direta com `scripts/gerar_audio.py`.
3. Salve o roteiro em `scripts/epX-roteiro.txt` (ex.: `scripts/ep4-roteiro.txt`).
4. **REGRA OBRIGATÓRIA DE CRÉDITOS (PARAR E AGUARDAR):** Mostre o roteiro completo para o usuário e **aguarde o "ok" dele antes de rodar `scripts/gerar_audio.py`**, para nunca gastar créditos da ElevenLabs sem aprovação prévia.

## Passo 3 — Geração Automática de Áudio e Timings (`scripts/gerar_audio.py`)
1. **Somente após o "ok" do usuário**, execute no terminal **uma única vez**:
   ```bash
   python scripts/gerar_audio.py scripts/epX-roteiro.txt epX
   ```
   *(Esse comando chama a API da ElevenLabs com `ELEVENLABS_API_KEY` e `ELEVENLABS_VOICE_ID` do `.env`, gera `public/audio/epX.mp3` e salva os timestamps por palavra em `scripts/epX-timings.json`.)*
2. Leia o arquivo gerado `scripts/epX-timings.json` para obter:
   - `totalDurationSec`: duração real do áudio em segundos (para definir a duração exata da composição: `Math.ceil(totalDurationSec * 30)` frames).
   - `segments`: tempos reais de início e fim de cada palavra (`text`, `startSec`, `endSec`) para preencher `startSec`, `endSec`, `talkingRanges` e alimentar as legendas dinâmicas palavra por palavra.

---

## Regra do Segundo Zero (Anti-Drop em 0:01) — Obrigatória
1. **Zero silêncio no início:** Em `scripts/gerar_audio.py`, não coloque pausas ou suspiros antes da primeira palavra. Se houver silêncio inicial no MP3 gerado, corte ou inicie o `<Audio>` no Remotion usando `startFrom={Math.round(firstWordStartSec * 30)}` baseado no `startSec` da primeira palavra de `scripts/epX-timings.json`, garantindo fala imediata no segundo `0:00`.
2. **Gancho falado imediato:** Nunca comece o roteiro falado com *"Dia X em Kepler-9"*. Coloque o número do dia e o planeta **apenas no HUD visual do topo** e inicie a primeira frase direto no conflito/mistério (**máximo de 8 palavras** no gancho).
3. **Frame 0 já no auge da cena:**
   - **Nunca comece com a sala vazia** esperando o personagem entrar andando. No frame 0, o personagem já deve estar em cena, grande e em destaque, com expressão compatível com o suspense (`'scared'` ou `'sad'`, nunca sorrindo).
   - **Nunca use fade-in** na Cena 1 nem no primeiro bloco de legenda. O frame 0 já deve abrir com alto contraste, movimento imediato (`spring` zoom ou tremor de câmera) e um card/texto de gancho de **2 a 4 palavras** em destaque nos primeiros **1,5 segundos**.

---

## Regras de Retenção Visual (Obrigatórias em todos os episódios)
1. **Tela cheia 9:16 real (sem tarjas pretas):** Todos os novos episódios usam `BackgroundBase`, `AlertLighting`, `CctvOverlay` e `VisorCrack` com `layout="vertical"` preenchendo **100% da tela `1080x1920`** (teto com tubulações/luz de emergência em cima, janela/console no meio e chão embaixo), com personagens maiores (`size ~740–840`) e próximos da câmera.
2. **Nada de tela parada:** A cada **2 a 3 segundos** deve haver uma mudança visual clara (zoom lento ou rápido, corte/pan de enquadramento, tremor de câmera, piscar/falha de luz ou entrada/animação de prop).
3. **Literalidade visual:** Todo elemento-chave citado no roteiro (pegadas, painel de senha, bateria caindo, relógio digital, tela CCTV, reflexo no monitor, visor rachado, etc.) precisa ser desenhado em SVG no estilo 2D Flat Vector (`#1a1a1a`, 4px) e animado em cena.
4. **Legendas dinâmicas curtas estilo TikTok (`DynamicSubtitles`):** Renderizar blocos de **2 a 4 palavras por vez**, posicionados no terço inferior (`bottom: 320px`, acima da barra do TikTok), com fonte bold grande, contorno preto grosso, sem fade-in no primeiro bloco e destaque em **amarelo (`#FACC15`)** na palavra exata falada (ou **vermelho `#EF4444`** nos momentos de terror), sincronizadas diretamente pelo `scripts/epX-timings.json`.
5. **Manter a regra de aprovação:** Sempre salvar o roteiro em `scripts/epX-roteiro.txt`, mostrar o texto completo e **aguardar o "ok" do usuário antes de rodar `gerar_audio.py`** na ElevenLabs.

---

## Passo 4 — Arquivo de Dados e Cenas (`src/data/epXScenes.ts` + Composição)
1. Crie `src/data/epXScenes.ts` seguindo o mesmo padrão de `src/data/ep1Scenes.ts`, usando os tempos reais lidos de `scripts/epX-timings.json`:
   - `EP{X}_FPS = 30`, `EP{X}_DURATION_SEC = totalDurationSec`, `EP{X}_DURATION_FRAMES = Math.ceil(totalDurationSec * 30)`, `EP{X}_AUDIO = "audio/ep{X}.mp3"`, `EP{X}_AMBIENT = "audio/ambiente.mp3"` (`volume: 0.15`, `loop`).
   - Array `EP{X}_SCENES` com `id`, `label`, `startSec`, `endSec`, `background`, `alertMode`, `alertFromSec?`, `backgroundChanges?`, `audioCue?`, `talkingRanges` (preenchidos a partir dos tempos reais de fala, mantendo a boca fechada nas pausas e silêncios), `subtitle` (blocos sincronizados) e `beats`.
2. Reutilize os componentes existentes em `src/components/` (`Astronaut`, `BackgroundBase`, `AlertLighting`, `IntercomRadio`, `CoffeeMug`, `OxygenTank`, `BrokenAntenna`, `DustFootprints`, `SecurityTablet`, `BiometricMonitor`) e helpers compartilhados (`Camera`, `Placed`, `Badge`, `Subtitles`, `HELENA`, `NARRATOR_SUIT`).
   - **Regra de novos assets:** Crie no máximo **1 ou 2 props novos** em `src/components/Props.tsx` apenas se a história realmente exigir, mantendo o estilo 2D Flat Vector / OverSimplified (`#1a1a1a`, 4px, cores chapadas).
3. Crie a composição `src/EpisodioX.tsx` (e os componentes de cena correspondentes, ex.: `src/episodioX/scenes.tsx`) em **tela cheia 9:16 real (`1080x1920`, `30fps`, sem tarjas pretas)** usando `layout="vertical"`, `<Audio startFrom={...} />` a partir da primeira palavra e `<DynamicSubtitles bottom={320} />`.
   - Use `<Sequence>` para cada cena, `interpolate()` para movimentação/pan e `spring()` para zooms de susto/destaque no rosto.
   - Use `getStaticFiles()` para carregar `public/audio/epX.mp3` (e `public/audio/ambiente.mp3` se existir).

## Passo 5 — Registro no Remotion (`src/Root.tsx`)
1. Registre a nova `<Composition id="EpisodioX" ... />` em `src/Root.tsx` com `width={1080}`, `height={1920}`, `fps={EP{X}_FPS}` e `durationInFrames={Math.ceil(totalDurationSec * 30)}` (usando o valor real obtido de `scripts/epX-timings.json`).
2. Valide o projeto com `npx tsc` e `npx eslint src` para garantir zero erros de tipo ou lint.

## Passo 6 — Atualizar a Continuidade (`LORE.md`)
1. Adicione o resumo do **Episódio X** na seção **5. Linha do Tempo dos Episódios** de `LORE.md` (incluindo dia, duração real, áudio, resumo dos eventos e novos ganchos abertos).
2. Caso tenha criado algum prop novo ou personagem novo, documente-o também nas seções **2** ou **3** de `LORE.md`.

## Passo 7 — Legenda, Hashtags e Pós-Publicação (`scripts/epX-post.txt`)
Crie o arquivo `scripts/epX-post.txt` pronto para copiar e colar no **TikTok** (e adaptável para **YouTube Shorts**), seguindo estas regras obrigatórias:

1. **Legenda curta de alto engajamento (máx. 3 linhas):**
   - **Linha 1 (Gancho):** Frase curta de suspense que apareça inteira antes do botão *"ver mais"* no TikTok, reforçando o mistério do episódio sem dar spoiler do final.
   - **Linha 2 (Gatilho de comentários):** Pergunta direta incentivando teorias do público.
   - **Linha 3 (CTA leve):** Chamada rápida para seguir e acompanhar o próximo dia em Kepler-9.
2. **Hashtags estratégicas (5 a 7 no total):**
   - Misturar hashtags de nicho (`#ficcaocientifica`, `#scifi`, `#animacao2d`, `#terrorcosmico`, `#suspense`), descoberta (`#historiascurtas`, `#espaco`) e a tag da série (`#diariodekepler`). Evitar excesso de tags genéricas.
3. **Comentário fixado (Bônus de retenção):**
   - Sugestão de 1º comentário para fixar logo após postar, apontando algum detalhe visual sutil da animação (algo no monitor, no reflexo, no painel ou no visor) para fazer o público reassistir ao vídeo procurando o detalhe.
4. **Título curto para YouTube Shorts (até 60 caracteres):**
   - Uma linha extra com um título forte e direto para quando o mesmo vídeo for publicado no YouTube Shorts.
