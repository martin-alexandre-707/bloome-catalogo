# HANDOFF — branch `preview-visual-conversao`

> **Leia primeiro `AGENTS.md`, `HANDOFF.md`, `docs/DESIGN-SYSTEM-BLOOME.md` e a
> ADR-039 em `docs/DECISOES.md` antes de qualquer ação.**

Documento de transferência para um Claude Code rodando em **outra máquina**.
O trabalho está **em andamento** (WIP): a variante **Fluxo** está implementada;
**Cinema** e **Vitrine** são só placeholders com a especificação pronta abaixo.
Nada foi promovido para `templates/index.html` nem para `static/css/styles.css`.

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

### 3.1 Fluxo (`?v=1`) — implementada; falta verificação final

Arquivos: `templates/prototipos/fluxo.html`, `static/css/prototipos/fluxo.css`,
`static/js/prototipos/fluxo.js`.

- **Pronto:**
  - Header sticky vinho com logo script `Bloome` (Playball) + estrela ✦; nav
    (Catálogo / Cápsula Maré / Sobre); Sacola (contagem real da sessão) e
    Entrar/painel conforme `session`.
  - Hero vinho `#772E3F` com script "Acessórios artesanais" (Playball,
    creme-ouro), H1 Poppins 700 em 2 linhas com "jeito" em Playfair itálico
    creme-ouro, subtítulo, 2 CTAs, e o palco da animação das 16 etiquetas
    (ícones SVG próprios + preço vindo do banco).
  - Animação WAAPI (uma `Animation` por etiqueta, keyframes multi-offset
    0 → 0.30 queda (easing de gravidade, exceção documentada ao "nunca
    ease-in") → repouso até ~0.45 → organização com ease-out
    `cubic-bezier(0.23,1,0.32,1)` em onda não uniforme; Catálogo Bloome em
    leque, Cápsula Maré em bloco depois). Mede os slots reais via
    `getBoundingClientRect` (responsivo); seed determinística
    (`mulberry32`); espera `document.fonts.ready` (máx. 900ms); contadores
    0→12 e 0→4 lidos de `Animation.currentTime` (pausam junto); racks e
    banner entram por animações com `fill: 'both'`; `ResizeObserver`
    recalcula layout; `IntersectionObserver` pausa o marquee fora da tela.
  - Controle único `.fx-play` (44×44, `aria-pressed`, rótulo dinâmico:
    Pausar → Retomar → Rever): pausa/retoma todas as animações; ao terminar
    vira "Rever" e reinicia. `prefers-reduced-motion`: estado final
    organizado estático, sem animações, botão oculto (via CSS), marquee
    parado.
  - Marquee em CSS (`transform: translateX(-50%)` linear infinito, 2 cópias).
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
- **Falta verificar (não testado depois do último patch):**
  1. Screenshot/servidor confirmando o texto do CTA primário visível e o
     layout desktop 1440 (estados: queda ~700ms, organizando ~1600ms, final
     ~4500ms após o load; note que ~0,8s do início é overhead/fontes).
  2. Screenshots mobile 390 (fold + full): racks (4 col + 2 col), banner com
     `width: min(100%, 480px)`, H1, cards 2 colunas.
  3. `prefers-reduced-motion: reduce` (deve mostrar tudo organizado, sem
     botão de pausa, marquee parado) e console sem erros.
  4. Teclado: Tab pelos links/botão, foco visível creme sobre vinho e tinta
     sobre creme/dourado; `1–3`, `←/→`, `R` no picker; pausar/retomar/rever.
  5. Ativar `fx-play` quando `finished` → replay; resize com janela mudando.
  6. Rodar checklist da skill `acessibilidade` (contraste já medido em
     `docs/DESIGN-SYSTEM-BLOOME.md`; falta revisão humana de leitor de tela,
     zoom 200%).
- **Arquivos/rotas:** links dos cards apontam para `/produtos/<slug>` (página
  real, ainda com o visual antigo — esperado nesta fase).

### 3.2 Cinema (`?v=2`) — NÃO implementada (placeholder)

Arquivos atuais: `templates/prototipos/cinema.html` (`<div class="vp vp-cinema">`),
`static/css/prototipos/cinema.css` (`/* em breve */`),
`static/js/prototipos/cinema.js` (no-op). **Especificação combinada:**

- "Filme sem vídeo" inspirado no "Veio": `<section class="cn-film">` com
  altura ~280vh e palco `.cn-stage` `position: sticky; top: 0; height: 100svh`.
- Foto `hero-bloome.jpg` (800×533) em `.cn-photo` full-bleed com `clip-path`
  animado por `view-timeline` (`view-timeline-name: --cn-film` no `.cn-film`;
  `animation-timeline: --cn-film; animation-range: contain 0% contain 78%`)
  expandindo de card arredondado (`inset(7% 5% 30% 5% round 26px)`) até
  `inset(0)` full-bleed; `img` com leve `scale(1.12→1)`.
- Título (`.cn-intro`: script "Acessórios artesanais" + H1 Playfair grande
  "Feito à mão. Feito pra você." + sub + CTA "Explorar o catálogo") sai com
  fade + `translateY(-24px)` entre `contain 0% → 38%`.
- Card de destaque (`.cn-spot`) aparece entre `contain 55% → 82%`: miniatura
  `cordao_amarracao.jpg` + "Cordão Amarração" + "R$ 30,00 · Volta em breve" +
  link "Ver peça →" para `/produtos/cordao-amarracao` (é o cordão que a modelo
  da esquerda usa na foto). `aria-label="Peça em destaque"`.
- **Fallback obrigatório:** fora de `@supports (animation-timeline: view())`
  ou em `prefers-reduced-motion: reduce`, layout estático acessível (foto em
  card, intro visível, destaque como card visível, sem sticky nem 280vh).
  Implementar com `@media (prefers-reduced-motion: no-preference) { @supports
  (animation-timeline: view()) { ... } }` e base = estado estático.
- Depois do filme: Catálogo Bloome (grade 4/2 colunas, foto 4:5 arredondada,
  hover zoom 1.04 em 240ms, pill "Em breve"); seção Cápsula Maré na identidade
  do PDF (fundo azul-noite `#243156` + script azul-maré + creme-ouro) com foto
  `capsula-mare.jpg` + 4 cards; seção "Três passos, uma peça sua." (01 Escolha a peça · 02 Personalize
  cores e pingentes — camurça/courinho · 03 Receba ou retire — UNIMA/Ponta
  Verde, Uber Flash, prazo mínimo 3 dias úteis); CTA final; footer tinta com
  wordmark gigante `BLOOME` (Playfair, clipado embaixo) + ✦.
- Fontes/cores: `docs/DESIGN-SYSTEM-BLOOME.md`. Tudo escopado em `.vp-cinema`.
- Ideia opcional (se sobrar tempo): usar `look-vermelho.jpg` / `look-preto.jpg`
  / `mare-sol.jpg` (novos assets reais) e/ou uma faixa de pingentes
  (`static/imgs/pingentes/*.jpg`, fundo `#E7DEDB`) na seção de personalização.

### 3.3 Vitrine (`?v=3`) — NÃO implementada (placeholder)

Arquivos atuais: `templates/prototipos/vitrine.html` (placeholder),
`static/css/prototipos/vitrine.css`, `static/js/prototipos/vitrine.js`.
**Especificação combinada:**

- Foco em conversão, tema escuro (tinta `#2A1118` / `#1E0D13`) + creme
  `#E8DEDC` + acentos creme-ouro `#DBD287` / vinho `#772E3F`.
- Header sticky escuro (sacola + entrar).
- Hero escuro em 2 colunas: copy + CTAs ("Ver o catálogo completo ↓",
  "Cápsula Maré →") + 3 garantias (feito à mão, retirada grátis/Uber Flash,
  Pix/débito/crédito); à direita, **destaque rotativo** de 4 produtos reais
  (sugestão: `cordao-coracao`, `colar-sao-bento`, `chocker-estrela-do-mar`,
  `colar-peixe-colorido`): slides empilhados com crossfade por `transition`
  (opacity ~500ms ease + scale 1.04→1 700ms ease-out), índice "01/04",
  overlay com nome/preço/link "Ver peça →", dots-botão (alvo 44px,
  `aria-current`) e botão pausar/retomar (`aria-pressed`, rótulo dinâmico).
  Auto-avanço a cada ~4s; **não avança em `prefers-reduced-motion`**; troca
  manual sempre funciona; cleanup do `setInterval` no unmount.
- Catálogo claro (`#E8DEDC`, cards `#FBF8F7`): filtros `role="group"` com
  botões `aria-pressed` — Todas (16), Catálogo Bloome (12), Cápsula Maré (4) —
  filtrando por `data-colecao` + `hidden`; região `aria-live="polite"`
  anunciando "Mostrando N peças…"; cards com nome (Poppins 600), preço (Lato
  700 vinho), pill "Em breve", hover lift só em hover gato.
- Banda Cápsula Maré (azul-noite/azul-maré do design system) com botão "Ver as
  4 peças" que aplica o filtro `mare`, rola até o catálogo e foca o botão de
  filtro (scroll suave só se não for reduced-motion).
- Seção "Como comprar" (3 passos com fatos do PDF) + CTA final + footer.
- Tudo escopado em `.vp-vitrine`.

---

## 4. Arquivos criados/modificados nesta branch

**Novos:**
- `prototipos.py` — blueprint `prototipos_bp`, rota `GET /prototipos` →
  `harness.html` com `catalogos=dados.listar_catalogos()`.
- `templates/prototipos/harness.html` — documento do picker + `<template>` das 3 variantes.
- `templates/prototipos/fluxo.html` — Fluxo completa (Jinja).
- `templates/prototipos/cinema.html`, `templates/prototipos/vitrine.html` — placeholders.
- `static/css/prototipos/picker.css` — base mínima + picker verbatim do PICKER.md.
- `static/css/prototipos/fluxo.css` — Fluxo completa.
- `static/css/prototipos/cinema.css`, `static/css/prototipos/vitrine.css` — placeholders.
- `static/js/prototipos/harness.js` — wiring do picker (teclas, `?v=`, re-mount, replay).
- `static/js/prototipos/fluxo.js` — animação WAAPI da Fluxo.
- `static/js/prototipos/cinema.js`, `static/js/prototipos/vitrine.js` — no-ops.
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
- `app.py` — `from prototipos import prototipos_bp` + `app.register_blueprint(prototipos_bp)` (só isso).
- `docs/DECISOES.md` — ADR-039 (append) + linha no índice.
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
  nem `ease-in` em UI (única exceção: queda por gravidade da Fluxo),
  `@media (hover:hover) and (pointer:fine)` em hover, `prefers-reduced-motion`
  sempre, controle de pausa em animação decorativa longa.
- **Fluxo:** WAAPI puro (sem libs) — um `Animation` por etiqueta com offsets;
  pausa/retome nativo (`Animation.pause/play`); contadores acoplados a
  `currentTime`; determinismo com `mulberry32`; `ResizeObserver` recalcula
  coordenadas dos slots; visual 100% `aria-hidden` (decorativo) com botão de
  controle fora dele.
- **Cinema (a fazer):** CSS scroll-driven (`view-timeline` + `animation-range`)
  dentro de `@supports` + fallback estático; sem JS de scroll.
- **Acessibilidade:** skill `acessibilidade` (`.claude/skills/acessibilidade/`)
  — `lang="pt-BR"` no harness, um `<h1>` por variante, landmarks, foco 3px
  visível com cor ≥3:1 por seção, alvos ≥44px, `aria-live`, contraste AA
  medido.
- **Dados:** sempre `catalogos`/`session`/`carrinho_qtd` vindos do Flask/Jinja
  (`dados.py` → Supabase). Nunca fixar preço/estoque/status em HTML, nunca
  calcular dinheiro no JS.
- **Referências analisadas:** PDF da dona (fonte de marca), prints/site
  AgentFlow e vídeo "Veio" (interação), listagem pública ProfitizeBuild
  (repertório). Nada foi copiado literalmente.

---

## 6. Próximos passos (em ordem)

1. **Conferir a Fluxo** no navegador/PowerShell: subir servidor com auto_reload
   (seção 2), abrir `http://127.0.0.1:5058/prototipos?v=1`; validar CTA com
   texto, animação queda→organização, contadores 12/4, banner, pausa/retomar/
   rever, marquee, mobile 390px (fold + página inteira), reduced-motion e
   console sem erros. Corrigir o que aparecer (tudo em `fluxo.*`).
2. **Implementar Cinema** (`cinema.html`, `cinema.css`, `cinema.js` — o JS pode
   ficar vazio se só usar CSS scroll-driven) seguindo a seção 3.2; testar com
   scroll em várias posições (início do filme, meio, fim), fallback estático
   (simular sem `animation-timeline` ou usar reduced-motion) e mobile.
3. **Implementar Vitrine** (`vitrine.html`, `vitrine.css`, `vitrine.js`)
   seguindo a seção 3.3; testar auto-avanço, dots, pausa, filtros + `aria-live`,
   reduced-motion, teclado e mobile.
4. **Verificar as três** com screenshots desktop 1440 e mobile 390 (fold +
   página inteira + estados), console limpo, teclado (`1–3`, `←/→`, `R`),
   `prefers-reduced-motion`. Atualizar a skill de acessibilidade e o checklist
   de `review-animations` (`.agents/skills/review-animations/STANDARDS.md`).
5. **Atualizar ADR-039** em `docs/DECISOES.md` (status: "Proposta/Aceita" e o
   que foi validado) — append-only, sem reescrever entradas antigas.
6. **Apresentar ao usuário** a tabela honesta das 3 direções (nome · eixo ·
   quando ganha · custo) e o link do picker; **esperar a escolha dele**.
7. **Só depois da escolha (Fase 6 da skill `prototype`):** promover a variante
   vencedora para `templates/index.html` (seguindo `base.html`/Onde estiver
   combinado com o usuário), mover CSS/JS para os caminhos de produção,
   remover a superfície `/prototipos` (`prototipos.py`, `templates/prototipos/`,
   arquivos `*_prototipos`), rodar a skill `acessibilidade`, atualizar
   README/PRD se necessário, commit sem atribuição de IA. Não fazer merge em
   `main` sem pedido explícito.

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
