# HANDOFF — branch `preview-visual-conversao`

> **Leia primeiro `AGENTS.md`, `HANDOFF.md`, `docs/DESIGN-SYSTEM-BLOOME.md` e a
> ADR-039 em `docs/DECISOES.md` antes de qualquer ação.**

Documento de transferência para um Claude Code rodando em **outra máquina**.
O trabalho está **pronto para a escolha do dono**: as três variantes (**Fluxo**,
**Cinema** e **Vitrine**) estão implementadas, verificadas e com coreografia de
movimento própria com sentido de loja (ver ADR-040, ADR-041 e ADR-042 em
`docs/DECISOES.md`), agora na rodada UAU foto-forward com interação de ponteiro
e scroll mais curto (ADR-044). A home principal `/` desta branch é o comparador
com **Atual + Fluxo + Cinema + Vitrine** (ADR-043; `/prototipos` continua como
modo teste). Nada foi promovido para a `main`: a promoção definitiva (Fase 6 da
skill `prototype`) só acontece depois da escolha do dono.

---

## 1. Objetivo e preferências do usuário

O usuário (dono do projeto Bloome, catálogo Flask de acessórios artesanais em
pt-BR) quer elevar a home a um "nível 2":

- **O que ele quer:** interatividade e animação ("o modelo interativo e
  moderno"). Referências enviadas: página da AgentFlow (etiquetas caem soltas →
  se organizam em colunas com contadores + botão de pausa) e a landing "Veio"
  da biblioteca ProfitizeBuild (scroll dirige a foto até virar o primeiro
  produto). Ele NÃO quer copiar a cor/tema dessas referências.
- **O que ele rejeitou:** o visual "editorial quente" da branch
  `preview-visual-moderno` ("cara pesada de IA": creme + serifa itálica + pill +
  eyebrow em caixa alta).
- **Identidade:** orbitando a esfera da Bloome, agora derivada do PDF da dona
  (`docs/DESIGN-SYSTEM-BLOOME.md`): vinho `#772E3F`, creme `#E8DEDC`, malva
  `#B98E98`, azul-maré `#6989D3`, azul-noite `#243156`, creme-ouro `#DBD287`,
  dourado `#E6A82E`, tinta `#2A1118`; fontes **Playfair Display**, **Playball**,
  **Poppins**, **Lato**; estrela ✦.
- **Entrega desejada:** 3 direções completas atrás do picker em `/prototipos`
  (`?v=1` Fluxo, `?v=2` Cinema, `?v=3` Vitrine), depois o usuário escolhe uma
  e só então ela é promovida (Fase 6 da skill `prototype`).
- **Estilo de ensino (AGENTS.md):** pt-BR, enxuto, termos técnicos explicados
  na mesma frase com analogia, um passo de cada vez, honestidade sobre o que
  foi ou não testado.
- **MCP Profitize** (`https://mcp.profitize.com.br/mcp`): exige OAuth e está
  nos planos pagos (401). Só conecte se o usuário pedir:
  `claude mcp add --transport http --scope user profitize https://mcp.profitize.com.br/mcp`
  e `/mcp` → Authenticate. A página pública
  `https://profitize.com.br/build/templates` (e `/build/landing-pages/<slug>`)
  lista prompts pagos com descrições públicas; já foi usada como repertório.

---

## 2. Bootstrap do ambiente (PC novo)

```bash
git clone -b preview-visual-conversao <URL_DO_REPO> bloome-visual-conversao
cd bloome-visual-conversao

# 1) .env — SEMPRE pedir ao usuário; nunca colar segredos em arquivo versionado
cp .env.example .env
#   Preencher: SECRET_KEY (qualquer segredo forte) e DATABASE_URL (mesmo projeto
#   Supabase do usuário; pedir a connection string a ele).

# 2) Ambiente Python
python -m venv .venv
# Windows: .venv\Scripts\activate     macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

# 3) Servidor (auto_reload LIGADO — ver aviso abaixo)
python -c "from app import app; app.jinja_env.auto_reload=True; app.config['TEMPLATES_AUTO_RELOAD']=True; app.run(host='127.0.0.1', port=5058, debug=False, use_reloader=False)"

# 4) Abrir http://127.0.0.1:5058/prototipos  (?v=1 Fluxo | ?v=2 Cinema | ?v=3 Vitrine)
```

**Aviso importante:** com `debug=False` o Flask **cacheia templates Jinja**. Se
subir com `python app.py` ou sem `jinja_env.auto_reload=True`, mudanças em
`templates/prototipos/*.html` não aparecem até reiniciar o processo (CSS/JS
estáticos são relidos a cada request). O servidor precisa de rede para o
Supabase (os dados do catálogo vêm de lá via `dados.py` → `listar_catalogos()`).
Sem `.env` válido o app não inicia (ADR-026). Não há modo mock.

---

## 3. Estado exato de cada variante

O harness está pronto: `templates/prototipos/harness.html` carrega as 4 fontes
do Google, os 3 CSS/JS e o picker (spec verbatim de
`.agents/skills/prototype/PICKER.md`). `static/js/prototipos/harness.js` monta
uma variante por vez a partir de `<template>` e chama `window.VP.<nome>(root)`,
que devolve uma função de cleanup. Teclas: `1–3`, `←/→`, `R` (replay). Seleção
persiste em `?v=N`.

### 3.1 Fluxo (`?v=1`) — implementada e verificada

Arquivos: `templates/prototipos/fluxo.html`, `static/css/prototipos/fluxo.css`,
`static/js/prototipos/fluxo.js`.

- **Pronto:**
  - Header sticky vinho com logo script `Bloome` (Playball) + estrela ✦; nav
    (Catálogo / Cápsula Maré / Sobre); Sacola (contagem real da sessão) e
    Entrar/painel conforme `session`.
  - Hero vinho `#772E3F` com script "Acessórios artesanais" (Playball,
    creme-ouro), H1 Poppins 700 com "jeito" em Playfair itálico creme-ouro,
    subtítulo, 2 CTAs e a **vitrine em atos** (ADR-042, substitui o palco de
    etiquetas): 3 peças reais buscadas por slug em `catalogos`
    (`cordao-coracao`, `colar-sao-bento`, `chocker-estrela-do-mar`; fallback
    nas 3 primeiras) com foto, nome e preço do banco, o look
    `look-vermelho.jpg` e o selo "Feito à mão" com contadores reais das duas
    coleções (12 e 4).
  - Animação WAAPI da vitrine (timeline mestra de 2s, pausável e com replay):
    o look abre por `clip-path` (`inset(10% round 26px) → inset(0)`) e assenta
    (`scale 1.06 → 1`); as 3 peças chegam em cascata com leve giro (atrasos
    230/350/470ms); o selo entra em 560ms e os contadores sobem de 0 aos totais
    lidos de `Animation.currentTime` (congelam na pausa). Controle único
    `.fx-play` (44×44, `aria-pressed`, rótulo dinâmico Pausar → Retomar →
    Rever): pausa/retoma/reinicia. `prefers-reduced-motion`: composição final
    estática, sem animações, botão oculto, contadores 12/4.
  - `ResizeObserver` e o foco/teclado do botão continuam; a antiga exceção de
    `ease-in` (gravidade das etiquetas), `mulberry32`, racks, slots, tags,
    banner e `IntersectionObserver` do marquee foram removidos junto com as
    etiquetas.
  - Marquee/faxa dirigida pelo scroll (2 cópias, `translateX(0 → -50%)` com
    `animation-timeline: scroll(root block)`; sem loop automático, some em
    reduced-motion).
  - Catálogo real (12 peças) em grade 4/3/2 colunas, cards brancos com foto
    4:5 (1000×1250), tag "Em breve" para `status_exibicao == 'volta_em_breve'`,
    hover só em `(hover:hover) and (pointer:fine)` (lift + sombra dura vinho +
    zoom 4,5% na foto em 240ms), botão `:active` com `scale(0.985)`.
  - Seção Cápsula Maré em azul-noite `#243156` (script "Cápsula" Playball
    azul-maré + "Maré" Playfair creme-ouro), foto `capsula-mare.jpg`, 4 cards
    em `#1B2647` com preço creme-ouro.
  - Seção "Por que a Bloome" (3 itens com copy do PDF: personalização,
    camurça/courinho, retirada UNIMA/Ponta Verde + Uber Flash + prazo mínimo
    de 3 dias úteis), CTA final em creme-ouro `#DBD287`, footer tinta com
    wordmark `BLOOME` Playfair 800 + ✦ e créditos do time + Linktree.
  - Correção de especificidade aplicada: `.vp-fluxo :where(a)` / `:where(button)`
    (antes `.vp-fluxo a` sobrescrevia `.fx-btn--cream` e o texto do CTA ficava
    invisível). Bug das racks corrigido: `.fx-racks` não tem mais
    `opacity:0`; o CSS usa `.fx-rack { opacity: 0 }` e o JS anima cada
    `.fx-rack`.
- **Verificado em 2026-12-16 (Chromium headless via puppeteer-core, 1440×900 e
  390×844; ADR-040):**
  1. CTA primário "Ver o catálogo ↓" visível (texto vinho `rgb(119,46,63)`
     sobre creme `rgb(232,222,220)` = 7,08:1); layout desktop/mobile (fold +
     página inteira) sem overflow horizontal (`scrollWidth == innerWidth`).
  2. Animação: `tocando → pausado → tocando → fim`, `aria-pressed` e rótulos
     dinâmicos corretos, contadores finais 12/4, "Rever" reinicia a timeline.
  3. `prefers-reduced-motion: reduce`: estado final organizado estático,
     contadores 12/4, banner visível (opacity 1), botão de pausa oculto,
     marquee sem animação.
  4. Teclado/harness: atalhos `1–3`, `←/→`, `R`; sticky do header corrigido
     (`overflow-x: clip` no root — `hidden` criava contêiner de scroll e
     quebrava o `position: sticky`).
  5. Console sem erros/avisos nem HTTP ≥400 (após `<link rel="icon"
     href="data:,">` no harness, que eliminou o 404 de `/favicon.ico`).
  6. **Não testado (exige humano):** Firefox/Safari reais, leitor de tela
     (NVDA/VoiceOver), zoom 200%, toque em aparelho real.
- **Arquivos/rotas:** links dos cards apontam para `/produtos/<slug>` (página
  real, ainda com o visual antigo — esperado nesta fase).

### 3.2 Cinema (`?v=2`) — implementada e verificada

- **Status:** implementada em `templates/prototipos/cinema.html` (Jinja com
  dados reais), `static/css/prototipos/cinema.css` e
  `static/js/prototipos/cinema.js` (`window.VP.cinema`: parallax de ponteiro na
  foto, ADR-044; o filme em si é 100% CSS scroll-driven).
  Detalhes/desvios na ADR-040: palco sticky em `top: var(--cn-header-h)` e
  `height: calc(100svh - var(--cn-header-h))` (não cobre/é coberto pelo header
  sticky de 72px/64px); `clip-path` inicial `inset(6% 5% 48% 5% round 26px)`
  no desktop e `inset(5% 5% 36% 5% round 20px)` no mobile (em vez de 30%) para
  a foto não invadir o título.
- **Verificado (ADR-040):** scroll no início/meio/fim do filme em 1440 e 390
  (clip-path, scale 1.12→1, intro com fade/translate até `visibility:hidden`,
  spot aparecendo com "Cordão Amarração · R$ 30,00 · Volta em breve" e link
  `/produtos/cordao-amarracao`); fallback reduced-motion estático (sem
  sticky/280vh, foto em card, intro e destaque visíveis, altura 1118px em
  1440); screenshots; console limpo.
- **Não testado (exige humano):** Firefox/Safari reais (o fallback por
  `@supports` cobre a ausência de `animation-timeline`), leitor de tela, zoom
  200%.
- **Especificação original (cumprida, com os desvios acima):**

  - "Filme sem vídeo" inspirado no "Veio": `<section class="cn-film">` com
    altura ~280vh e palco `.cn-stage` sticky.
  - Foto `hero-bloome.jpg` (800×533) em `.cn-photo` com `view-timeline-name:
    --cn-film`; `animation-range: contain 0% contain 78%`; `clip-path` de card
    arredondado até `inset(0)`; `img` com `scale(1.12→1)`.
  - Título (`.cn-intro`: script "Acessórios artesanais" + H1 Playfair "Feito à
    mão. Feito pra você." + sub + CTA "Explorar o catálogo") sai com fade +
    `translateY(-24px)` entre `contain 0% → 38%`.
  - Card de destaque (`.cn-spot`) aparece entre `contain 55% → 82%` com dados
    reais do banco (`cordao-amarracao`, `aria-label="Peça em destaque"`).
  - **Fallback obrigatório:** fora de `@supports (animation-timeline: view())`
    ou em `prefers-reduced-motion: reduce`, layout estático acessível.
  - Depois do filme: Catálogo Bloome (12 peças, grade 4/2), Cápsula Maré
    (`#243156` + `capsula-mare.jpg` + 4 cards), "Três passos, uma peça sua."
    (01–03 + faixa de pingentes reais), CTA final, footer tinta com wordmark
    gigante `BLOOME` + ✦.
  - Fontes/cores: `docs/DESIGN-SYSTEM-BLOOME.md`. Tudo escopado em `.vp-cinema`.

### 3.3 Vitrine (`?v=3`) — implementada e verificada

- **Status:** implementada em `templates/prototipos/vitrine.html` (Jinja com
  dados reais), `static/css/prototipos/vitrine.css` e
  `static/js/prototipos/vitrine.js` (`window.VP.vitrine` com cleanup).
- **Verificado (ADR-040):** auto-avanço a cada 4s, dots (44px, `aria-current`),
  pausa/retomada (`aria-pressed` + rótulo dinâmico; não avança pausado),
  foco no link do slide ativo impede o auto-avanço de escondê-lo; filtros
  (16/12/4) + `aria-live`; banda Cápsula Maré aplica `mare`, rola até o
  catálogo (topo a 84px) e foca o botão de filtro; reduced-motion sem
  auto-avanço e troca manual instantânea (`transition: 0s`); foco visível
  creme nas seções escuras e tinta nas claras; 21 imagens carregam após rolar;
  screenshots 1440/390 (fold, catálogo, banda, footer) sem overflow; console
  limpo.
- **Não testado (exige humano):** leitor de tela, zoom 200%, toque real,
  Firefox/Safari; contraste do overlay das fotos conferido visualmente nas 4
  peças (gradiente escuro), não medido pixel a pixel.
- **Especificação original (cumprida):**
  - Foco em conversão, tema escuro (tinta `#2A1118` / `#1E0D13`) + creme
    `#E8DEDC` + acentos creme-ouro `#DBD287` / vinho `#772E3F`.
  - Header sticky escuro (sacola + entrar reais da sessão).
  - Hero escuro em 2 colunas: copy + CTAs ("Ver o catálogo completo ↓",
    "Cápsula Maré →") + 3 garantias (feito à mão, retirada grátis/Uber Flash,
    Pix/débito/crédito); à direita, destaque rotativo de 4 produtos reais
    (`cordao-coracao`, `colar-sao-bento`, `chocker-estrela-do-mar`,
    `colar-peixe-colorido`) buscados por slug em `catalogos`; slides empilhados
    com crossfade por `transition` (opacity 500ms ease + scale 1.04→1 700ms
    ease-out), índice `01/04`, dots-botão 44px (`aria-current`) e botão
    pausar/retomar (`aria-pressed`); auto-avanço ~4s, desligado em
    reduced-motion, troca manual sempre funciona; cleanup do `setInterval`.
  - Catálogo claro (`#E8DEDC`, cards `#FBF8F7`): filtros `role="group"` com
    `aria-pressed` — Todas (16), Catálogo Bloome (12), Cápsula Maré (4) —
    filtrando por `data-colecao` + `hidden`; região `aria-live="polite"`
    anunciando "Mostrando N peças…"; cards com nome Poppins 600, preço Lato
    700 vinho, pill "Em breve", hover lift só em hover gato.
  - Banda Cápsula Maré (azul-noite/azul-maré, com `mare-sol.jpg`) com botão
    "Ver as 4 peças" que aplica o filtro `mare`, rola até o catálogo e foca o
    botão de filtro.
  - "Como comprar" (3 passos com fatos do PDF) + CTA final + footer. Tudo
    escopado em `.vp-vitrine`.

### 3.4 Camada de movimento nas 3 (ADR-041) — implementada e verificada

- **Comum:** barra fina de progresso de scroll no rodapé do `<header>`
  (`fx`/`cn`/`vt-progress`, `aria-hidden`, CSS puro com
  `animation-timeline: scroll(root block)`); reveals por
  `animation-timeline: view()` em seções, listas e grids (`entry 0% → 92%`;
  marca do footer `entry 0% → 60%`) e parallax `translateY(-4% → 4%)` +
  `scale(1.09)` nas fotos da faixa Maré (`cover 0% → 100%`). Tudo dentro de
  `@media (prefers-reduced-motion: no-preference) { @supports
  (animation-timeline: …) { … } }`; a base CSS segue estática e visível. O
  reveal é aplicado no wrapper/section (`li`), nunca no card clicável, para o
  `fill` não anular o hover. Setas dos CTAs deslocam 3px no hover (somente
  `(hover: hover) and (pointer: fine)` e sem reduced-motion).
- **Vitrine:** entrada do hero (`.vt-hero__copy` 620ms; `.vt-destaque` 700ms +
  110ms), texto do slide ativo em 4 partes com atrasos 40–190ms a cada troca,
  zoom lento da imagem ativa (`scale 1 → 1.05` em 4200ms linear) e animação
  WAAPI no filtro (`.vt-card` 320ms ease-out, atraso `min(índice,6)×24ms`,
  cancelada antes de novo filtro, no cleanup e ao entrar reduced-motion).
- **Verificado (ADR-041):** progresso 0 → 0,43/0,46/0,19 → 1; grids opacity
  0 → 1 ao rolar; parallax `matrix(1.09, …)`; footer opacity 1 no fim; filtro
  Maré com 4 animações e estado final opacity 1/transform `none`; imagem ativa
  `scale(1.05)`; hover das setas: `translateY(3px)` nas 3; reduced-motion: 0
  animações, progresso oculto, li opacity 1 antes/depois de rolar, Cinema
  estático (1118px), slide `transform: none`, filtro sem animação; sem overflow
  em 1440/390; console limpo. **Não testado:** Firefox/Safari reais, leitor de
  tela, zoom 200%, toque real, hover híbrido.

### 3.5 Coreografia com sentido nas 3 (ADR-042) — implementada e verificada

Substitui a seção 3.4 onde ela foi superada (etiquetas da Fluxo removidas;
troca de slide, zoom e filtro da Vitrine reescritos). Detalhes e números na
ADR-042.

- **Fluxo:** hero de etiquetas removido (`.fx-tag*`, `.fx-rack*`, `.fx-slot*`,
  `.fx-banner`, `icones`, WAAPI de queda/gravidade, `mulberry32`, IO do
  marquee). Vitrine em atos com 3 peças reais (foto/nome/preço do banco),
  look, selo com contadores 12/4; timeline mestra WAAPI de 2s com botão
  Pausar/Retomar/Rever; marquee vira faixa dirigida pelo scroll.
- **Cinema:** H1 entra em 2 linhas por máscara ao carregar + script/sub/CTA;
  títulos de seção sobem linha a linha presos ao scroll; no fim do filme o
  palco sticky recua (`scale 1 → 0.9`) e vira cartão arredondado
  (`round 0 → 28px`) revelando o fundo do filme enquanto o catálogo sobe;
  cards e passos em cascata por coluna; `.cn-spot__foto` e `.cn-spot__txt`
  entram em camadas. Tudo em CSS puro dentro de `@supports`/`no-preference`.
- **Vitrine:** troca de slide por wipe (`vt-wipe`, `clip-path`, 760ms) com o
  anterior visível embaixo até cobrir; foto ativa em pan/zoom (`vt-pan`,
  4200ms linear); nome em máscara (`vt-mask-up`); barra de tempo `.vt-rotador`
  em WAAPI (4s, substitui o `setInterval` como relógio, pausa/retoma junto,
  reinicia no dot, segura com foco no slide, oculta em reduced-motion);
  filtros com FLIP (cards retidos deslizam `translate(dx,dy) → 0` em 420ms,
  entrantes em cascata 340ms, cancelável em refiltro/cleanup/reduced);
  parallax de ponteiro `--vt-px/--vt-py` só em hover fino e sem
  reduced-motion.
- **Verificado (ADR-042):** Fluxo sem resíduos de etiqueta, 3 peças reais
  (Cordão Coração R$ 45,00; Colar São Bento R$ 30,00; Chocker Estrela do Mar
  R$ 30,00), pausa congela contadores (8/3), fim 12/4, replay zera, marquee
  `translateX(-574px)` ao rolar 40%; Cinema palco `scale(1)` → `0.9875` →
  `0.9398` → `0.9` com `round 0 → 3.49 → 16.84 → 28px`, H1 "Feito à mão.
  Feito pra você." com 2 `cn-mask-up`, cards `cn-card-in`, footer/progresso 1;
  Vitrine barra 4000ms, auto-avanço 0→1, pausa congela (t≈1,1s) e não avança
  em 4,3s, retomada avança para 2, dot 0 reinicia (t≈150ms), FLIP
  `todas→maré` = 4 animações de 420ms com `translate(0px, 1240.87px) → 0`,
  `maré→todas` = 4 FLIP + 12 entradas (atrasos 0…168ms), refiltro cancela sem
  sobras, parallax `--vt-px: 0.8`, `--vt-py: -0.6`, `translate: -1.12% 0.84%`;
  reduced-motion: 0 animações nas 3 (antes/depois de rolar), barra
  `display:none`, sem auto-avanço, filtro e dot sem animação, Cinema estático
  1118px; sem overflow 1440/390; console limpo; suítes antigas OK. **Não
  testado:** Firefox/Safari reais, leitor de tela, zoom 200%, toque real,
  hover híbrido, daltonismo.

### 3.6 Home principal como comparador: Atual + 3 versões (ADR-043) — implementada e verificada

- **Rotas:** `/` (`app.py:index`) renderiza o harness abrindo em **Atual**
  (`inicial="atual"`, URL `/?v=0`); `/prototipos` (`prototipos.py:comparar`)
  continua abrindo em **Fluxo** (`inicial="fluxo"`, URL `?v=1`); `/home-atual`
  (`app.py:home_atual`) renderiza o `templates/index.html` real (home de
  produção atual, intocada) para o iframe; `/produtos` 301 →
  `/home-atual#catalogo-bloome`.
- **Picker:** itens `Atual · Fluxo · Cinema · Vitrine` (picker verbatim da
  skill; CSS extra só para o iframe/`hidden`). "Atual" é um
  `<iframe id="proto-atual" data-src="/home-atual">` em tela cheia, carregado
  só ao selecionar; o harness reescreve dentro dele links `/` e `/#…` para
  `/home-atual`, encaminha as teclas do picker (same-origin) e evita
  comparador dentro de comparador.
- **URL/teclado:** `?v=0` Atual, `?v=1` Fluxo, `?v=2` Cinema, `?v=3` Vitrine
  (links do modo teste preservados). Teclas `0–3` mantêm `1–3` = Fluxo/Cinema/
  Vitrine e `0` = Atual; `←/→` ciclam na ordem do picker; `R` remonta (em Atual
  recarrega o iframe).
- **Verificado (ADR-043):** `/` com labels corretos, 1 `aria-current`,
  iframe em `/home-atual` (h1 BLOOME, 16 cards, 0 imagens quebradas), links
  internos reescritos (`/home-atual`, CTA `/home-atual#catalogo-bloome`), CTA
  rola o iframe (scrollY 636) sem escapar; troca para Fluxo/Cinema/Vitrine e
  volta para Atual; teclado incluindo foco dentro do iframe (`2` → Cinema);
  `/prototipos` abre em Fluxo e `?v=0` abre Atual; `/home-atual` 200, `/sobre`
  200, `/produtos` 301 → `/home-atual#catalogo-bloome`; mobile 390 com picker
  de 295px (x=48, 24px do rodapé) e sem overflow; suítes antigas
  (`test-motion-check`, `test-a11y`, `test-fluxo-vitrine`) OK. **Não testado:**
  Render real (serviço será criado pelo dono na branch), Firefox/Safari reais,
  leitores de tela, zoom 200%, toque real.
- **Importante:** a `main` não foi tocada e nada foi mergeado; o commit fica na
  branch `preview-visual-conversao`.

### 3.7 Rodada UAU: hero foto-forward, ponteiro interativo e scroll curto (ADR-044)

- **Feedback que guiou:** gostaram de Fluxo e Vitrine; "muito texto em cima",
  "foto mais visível sem scrollar"; fotos grandes/pequenas; home atual longa
  demais ("scroll infinito"); Fluxo apontado como o "melhorzin".
- **Fluxo:** hero em 2 colunas (`fx-hero__texto` + `fx-hero__midia`), fecha em
  828px na dobra 1440×900; look 444×646 dominante, 3 peças reais + selo ao
  lado; título 4vw e subtítulo curto; entradas WAAPI com `fill: 'backwards'`;
  parallax de ponteiro em camadas (`--fx-px/--fx-py` no `.fx-visual`: look
  −10/−8px, peças +7/+10/+5px, selo −5/−4px) só em hover fino e
  no-preference; mobile topo → mídia (316px) → copy, CTA visível na dobra
  (hero 645px em 390×844); glow radial no hero; seções mais compactas.
- **Cinema:** filme 280vh → **200vh** (1800px/1688px); foto abre quase em tela
  cheia (`inset(10px round 24px)` / `8px round 18px`) e expande até `inset(0)`
  em contain 0–70%; título sobreposto em creme/ouro com gradiente
  `.cn-photo::after` e CTA creme; ranges reajustados (intro 0–32%, spot
  48–74%, camadas 48–78%/54–86%, palco recua 78–100%); parallax de ponteiro
  na foto (`--cn-px/--cn-py` + `translate` ±1,2% em `cinema.js`); paddings
  reduzidos; docH 6697 → 5744.
- **Vitrine:** destaque até 480px (480×600; hero termina em y≈854), título
  4.6vw e subtítulo curto; mobile com `display: contents` na copy e ordem
  script → título → sub → destaque (320×400 em y 301–701) → CTAs → garantias;
  entrada do hero anima os filhos; tilt 3D (±2,5°, perspective 1100px) +
  brilho radial no `::after` (`--vt-hover`) + foto `translate` ±1,8%; wipe,
  pan, máscara, barra de tempo e FLIP mantidos; paddings reduzidos; docH
  4635 → 4487.
- **Verificado (ADR-044):** números e estados computados na ADR-044;
  reduced-motion com 0 animações nas 3 e estados estáticos (Fluxo
  `transform: none`, Cinema fallback 1118px com título tinta, Vitrine palco
  `transform: none`, barra oculta, sem auto-avanço); suítes antigas
  (`test-motion-check`, `test-a11y`, `test-fluxo-vitrine`, `hover-check`,
  `footer-check`, `test-cinema-end`, `test-comparador`) OK, sem overflow 390
  e console limpo. **Não testado:** Firefox/Safari reais, leitores de tela,
  zoom 200%, toque em aparelho real, hover híbrido, Render real.

---

## 4. Arquivos criados/modificados nesta branch

**Novos:**
- `prototipos.py` — blueprint `prototipos_bp`, rota `GET /prototipos` →
  `harness.html` com `catalogos=dados.listar_catalogos()` e `inicial="fluxo"`
  (ADR-043).
- `templates/prototipos/harness.html` — documento do picker com Atual + 3
  variantes (`<template>` das 3 + iframe `#proto-atual` para `/home-atual`),
  `data-inicial`, `data-ready` e `<link rel="icon" href="data:,">` (evita 404
  de `/favicon.ico`).
- `templates/prototipos/fluxo.html` — Fluxo completa (Jinja).
- `templates/prototipos/cinema.html` — Cinema completa (Jinja).
- `templates/prototipos/vitrine.html` — Vitrine completa (Jinja).
- `static/css/prototipos/picker.css` — base mínima + picker verbatim do PICKER.md
  + iframe `.proto-atual` e estado `[hidden]` (ADR-043).
- `static/css/prototipos/fluxo.css` — Fluxo completa.
- `static/css/prototipos/cinema.css` — Cinema completa (base estática + scroll-driven em `@supports`).
- `static/css/prototipos/vitrine.css` — Vitrine completa.
- `static/js/prototipos/harness.js` — wiring do picker com 4 opções (Atual em
  iframe + 3 templates), `?v=0..3`, teclas `0–3`/`←→`/`R`, reescrita de links
  e encaminhamento de teclado do iframe (ADR-043).
- `static/js/prototipos/fluxo.js` — vitrine do hero em atos (WAAPI, pausa/replay,
  contadores) — ADR-042.
- `static/js/prototipos/cinema.js` — `window.VP.cinema`: parallax de ponteiro na
  foto do filme (`--cn-px/--cn-py`, ±1,2%) com cleanup (ADR-044); o filme em si
  continua 100% CSS scroll-driven.
- `static/js/prototipos/vitrine.js` — destaque rotativo com barra de tempo WAAPI
  + filtros com FLIP + banda Maré + parallax de ponteiro (ADR-042).
- Camada de movimento (ADR-041, seção 3.4) e coreografia (ADR-042, seção 3.5):
  spans de progresso nos 3 `templates/prototipos/*.html`, reveals/parallax/
  máscaras/wipe/FLIP nos 3 CSS de protótipo, `fluxo.js` e `vitrine.js`.
- `static/imgs/pingentes/*.jpg` — 19 pingentes reais recortados do PDF
  (fundo `#E7DEDB`): coracao, olho-grego, sao-bento, medalha, gota,
  gota-perola, gota-corrente, cruz, estrela-do-mar, estrela, sol,
  concha-perola, peixe-colorido, peixe-ouro, espinha, peixinho, ferradura-dupla,
  ferradura-escura, letras.
- `static/imgs/look-vermelho.jpg`, `static/imgs/look-preto.jpg`,
  `static/imgs/mare-sol.jpg` — fotos de lifestyle reais do PDF (533×800).
- `docs/DESIGN-SYSTEM-BLOOME.md` — tokens, tipografia, marca, movimento, a11y.
- `HANDOFF.md` — este arquivo.

**Modificados:**
- `app.py` — `from prototipos import prototipos_bp` +
  `app.register_blueprint(prototipos_bp)`; na ADR-043 a raiz `/` passou a
  renderizar o comparador (`inicial="atual"`), foi criada a rota
  `/home-atual` (renderiza `templates/index.html`) e `/produtos` passou a
  redirecionar para `/home-atual#catalogo-bloome`.
- `docs/DECISOES.md` — ADR-039 (append) + linha no índice; ADR-040
  (implementação de Cinema/Vitrine + validação das 3), ADR-041 (camada de
  movimento nas 3), ADR-042 (coreografia com sentido nas 3) e ADR-043
  (comparador na home principal) e linhas no índice.
- `.agents/skills/acessibilidade/SKILL.md` — checklist §9 (movimento e
  componentes interativos aprendidos em `/prototipos`).
- `.agents/skills/review-animations/STANDARDS.md` — notas do projeto Bloome
  (exceções documentadas e método de verificação).
- `static/css/prototipos/fluxo.css` — `overflow-x: clip` no root (mantém o
  header sticky) e correção de especificidade `:where(a)`/`:where(button)`.
- `static/imgs/*.jpg` (16 produtos + `capsula-mare.jpg`) — versões em alta
  resolução (1000×1250) copiadas de `preview-visual-moderno` (ADR-038).

**Ficaram fora do git (por design):** `.env`, `_interno/` (inclui o PDF
original `Catalogo-BLOOME.pdf` — só existe no PC do usuário; os assets úteis já
foram extraídos para `static/imgs/`), `_scratch/` (screenshots, ferramentas de
captura CDP `shot.mjs`/`eval.mjs`, páginas PNG do PDF), `.venv/`,
`__pycache__/`, `.vscode/`.

**Não tocados:** `templates/index.html`, `templates/produto.html`,
`static/css/styles.css`, `static/js/` da produção, banco (nenhuma migração).

---

## 5. Decisões de design system e código (resumo)

- **Design system:** ver `docs/DESIGN-SYSTEM-BLOOME.md`. Resumo: átomos do PDF
  (cores/fontes/logo/✦) refinados para AA; 4 famílias Google: Playfair Display
  (serifa), Playball (script), Poppins (sans), Lato (texto).
- **Harness:** skill `prototype` (`.agents/skills/prototype/SKILL.md` e
  `PICKER.md`): picker é chrome, não muda; variante nunca importa do harness;
  troca é instantânea (sem transição); re-mount por `<template>`.
- **Movimento:** skills `emil-design-eng`, `animate`, `choreograph`,
  `review-animations` em `.agents/skills/`. Regras: só `transform`/`opacity`/
  `clip-path`, `--ease-out: cubic-bezier(0.23,1,0.32,1)`, nunca `transition: all`
  nem `ease-in` em UI (a antiga exceção da gravidade das etiquetas da Fluxo
  deixou de existir com a ADR-042),
  `@media (hover:hover) and (pointer:fine)` em hover, `prefers-reduced-motion`
  sempre, controle de pausa em animação decorativa longa. Camada extra
  (ADR-041): progresso de scroll, reveals/parallax CSS scroll-driven (sempre
  dentro de `@supports` + `no-preference`), setas com nudge de 3px só em hover
  fino. Coreografia (ADR-042): máscaras de título (`overflow:hidden` +
  `translateY(112%→0)`), wipe por `clip-path` na Vitrine, transição de cena
  (recuo + cantos arredondados) no palco do Cinema, FLIP nos filtros da
  Vitrine (WAAPI transiente, cancelável) e parallax de ponteiro por custom
  properties só em hover fino.
- **Fluxo:** WAAPI puro (sem libs) — timeline mestra de 2s com pausa/retome
  nativo (`Animation.pause/play`) e replay; contadores acoplados a
  `currentTime`; 3 peças reais do banco + look + selo; visual 100%
  `aria-hidden` (decorativo) com botão de controle fora dele; `ResizeObserver`
  para o layout; marquee dirigido pelo scroll (sem loop/IO).
- **Cinema:** CSS scroll-driven (`view-timeline` + `animation-range`)
  dentro de `@supports` + fallback estático; sem JS de scroll. Palco sticky
  abaixo do header (`top: var(--cn-header-h)`), `visibility` discreta nos
  keyframes para esconder intro/spot também da ordem de foco; saída do palco
  em `contain 78% → 100%` (recua e vira cartão) e camadas no destaque
  (`.cn-spot__foto`/`.cn-spot__txt`).
- **Vitrine:** destaque rotativo com slides empilhados; o ativo entra por
  wipe (`vt-wipe`) e o anterior só some depois de coberto; foto em pan/zoom
  lento; nome em máscara; `inert` + `aria-hidden` nos inativos; pausa com
  `aria-pressed`; barra de tempo WAAPI de 4s como relógio do rotador (pausa
  junto, não avança com foco no slide, some em reduced-motion; `setInterval`
  só como fallback); filtros `aria-pressed` + `hidden` + `role="status"
  aria-live="polite"` com FLIP cancelável; banda Maré que filtra/rola/foca;
  JS com cleanup de listeners, animações e parallax.
- **Rodada UAU (ADR-044):** heróis foto-forward (foto dominante na primeira
  dobra no desktop e no mobile; menos texto no topo), interação de ponteiro em
  camadas (Fluxo: `--fx-px/--fx-py` em look/peças/selo; Cinema: `--cn-px/--cn-py`
  com `translate` na foto; Vitrine: tilt 3D + brilho `::after` com
  `--vt-hover` + `translate` na foto), sempre só em
  `(hover: hover) and (pointer: fine)` + no-preference, com reset em
  `pointerleave`/reduced/cleanup. Filme do Cinema encurtado para 200vh e
  paddings das seções reduzidos nas 3 para diminuir o scroll.
- **Acessibilidade:** skill `acessibilidade` (`.agents/skills/acessibilidade/`)
  — `lang="pt-BR"` no harness, um `<h1>` por variante, landmarks, foco 3px
  visível com cor ≥3:1 por seção, alvos ≥44px, `aria-live`, contraste AA
  medido. Itens de movimento/componentes interativos adicionados ao checklist
  §9 da skill.
- **Dados:** sempre `catalogos`/`session`/`carrinho_qtd` vindos do Flask/Jinja
  (`dados.py` → Supabase). Nunca fixar preço/estoque/status em HTML, nunca
  calcular dinheiro no JS.
- **Referências analisadas:** PDF da dona (fonte de marca), prints/site
  AgentFlow e vídeo "Veio" (interação), listagem pública ProfitizeBuild
  (repertório). Nada foi copiado literalmente.

---

## 6. Próximos passos (em ordem)

1. ~~Conferir a Fluxo~~ — **feito** (seção 3.1; Chromium headless, 1440/390,
   estados da animação, reduced-motion e teclado).
2. ~~Implementar Cinema~~ — **feito** (seção 3.2; scroll-driven em CSS puro +
   fallback estático verificado em reduced-motion).
3. ~~Implementar Vitrine~~ — **feito** (seção 3.3; destaque rotativo, filtros,
   `aria-live`, banda Maré, reduced-motion e teclado verificados).
4. ~~Verificar as três + atualizar skills~~ — **feito** (ADR-040; skills
   `acessibilidade` e `review-animations/STANDARDS.md` atualizadas). Camada de
   movimento extra nas 3 (revelações/parallax/progresso/setas + entradas e
   filtro na Vitrine) implementada e verificada na ADR-041. Coreografia com
   sentido nas 3 (Fluxo sem etiquetas + vitrine em atos; Cinema com cena/
   máscaras/cascata/camadas; Vitrine com wipe/pan/máscara/barra de tempo/FLIP)
   implementada e verificada na ADR-042 (seção 3.5). Continua pendente o
   teste humano: Firefox/Safari reais, leitor de tela, zoom 200%, toque em
   aparelho real.
5. ~~Atualizar ADR-039~~ — **feito** via ADR-040 (complementa a ADR-039 sem
   reescrever o texto antigo) + linha no índice; ADR-041, ADR-042 e ADR-043
   também acrescentadas ao final, sem reescrever as anteriores.
6. **Testar no Render pela branch (ADR-043):** criar um serviço Render novo
   apontando só para a branch `preview-visual-conversao` (sem merge na `main`)
   e abrir `/` — comparador com **Atual** (home de produção em iframe via
   `/home-atual`) + **Fluxo/Cinema/Vitrine** no picker de baixo; `/prototipos`
   segue como modo teste abrindo em Fluxo. Validar também em aparelho real
   (Firefox/Safari, leitor de tela, zoom 200%, toque).
7. **Apresentar ao usuário** a tabela honesta das 3 direções (nome · eixo ·
   quando ganha · custo), com a coreografia (ADR-042), e o link do
   comparador/Render; **esperar a escolha dele** (não promover nada antes).
8. **Só depois da escolha (Fase 6 da skill `prototype`):** promover a variante
   vencedora para `templates/index.html` (seguindo `base.html`/Onde estiver
   combinado com o usuário), mover CSS/JS para os caminhos de produção,
   substituir a raiz `/` pela variante vencedora e remover a superfície do
   comparador (`prototipos.py`, `/home-atual`, `templates/prototipos/`,
   arquivos `*_prototipos`, salvo pedido explícito para manter), rodar a skill
   `acessibilidade`, atualizar README/PRD se necessário, commit sem atribuição
   de IA. Não fazer merge em `main` sem pedido explícito.

---

## 7. Higiene obrigatória

- **Nunca** commitar `.env`, `_interno/`, `_scratch/`, `.venv/`, `__pycache__/`,
  `.vscode/`.
- **Nenhum** `Co-Authored-By`, e-mail `@anthropic.com` ou atribuição de IA em
  commits (ADR-007 e instrução do usuário). Autor/committer são pessoas do time.
- **Não** fazer push em `main` nem merge sem a escolha explícita do usuário.
- **Não** alterar `templates/index.html` nem `static/css/styles.css` antes da
  escolha da variante.
- Contexto econômico (AGENTS.md): resposta enxuta, cite `arquivo:linha`, não
  cole arquivos grandes, use Grep/Read com offset em `docs/DECISOES.md`.
