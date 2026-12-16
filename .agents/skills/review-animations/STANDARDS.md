# Animation Standards Reference

The precise values, curves, and rules behind the review. Cite these in findings instead of approximating. Distilled from Emil Kowalski's design engineering philosophy.

## Should it animate? (frequency table)

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | No animation. Ever. |
| Tens of times/day (hover effects, list navigation) | Remove or drastically reduce |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare / first-time (onboarding, feedback, celebrations) | Can add delight |

**Never animate keyboard-initiated actions** — they repeat hundreds of times daily; animation makes them feel slow and disconnected. (Raycast has no open/close animation — correct for something used hundreds of times a day.)

Valid purposes for motion: spatial consistency, state indication, explanation, feedback, preventing jarring change. "It looks cool" on a frequently-seen element is not valid.

## Easing

Decision order:
- Entering or exiting → **`ease-out`** (starts fast, feels responsive)
- Moving / morphing on screen → **`ease-in-out`**
- Hover / color change → **`ease`**
- Constant motion (marquee, progress) → **`linear`**
- Default → **`ease-out`**

**Never `ease-in` on UI.** It starts slow, delaying the exact moment the user is watching. `ease-out` at 200ms *feels* faster than `ease-in` at 200ms.

Built-in CSS easings are too weak. Use strong custom curves:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* strong ease-out for UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* strong ease-in-out for on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like drawer curve (Ionic) */
```

Find curves at [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/) — don't hand-roll from scratch.

## Duration

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers | 200–500ms |
| Marketing / explanatory | Can be longer |

**Rule: UI animations stay under 300ms. Modals, drawers, sheets, and toasts are the documented exceptions** (modals and drawers up to 500ms; toasts use Sonner's 400ms `ease`, see Cohesion). A 180ms dropdown feels more responsive than a 400ms one. Faster spinners make load feel faster (same actual time). Instant tooltips after the first (skip delay + animation) make a toolbar feel faster.

## Physicality

- **Never `scale(0)`.** Start from `scale(0.9–0.97)` + `opacity: 0`. Nothing in the real world appears from nothing.
- **Origin-aware popovers.** Scale from the trigger, not center:
  ```css
  .popover { transform-origin: var(--transform-origin); } /* Base UI */
  ```
  **Modals are exempt** — they appear centered in the viewport, keep `transform-origin: center`.
- **Button press feedback.** `transform: scale(0.97)` on `:active`, `transition: transform 160ms var(--ease-out)`. Subtle (0.95–0.98). Applies to any pressable element.

## Springs

Feel natural because they simulate physics; no fixed duration — they settle on parameters. Use for: drag with momentum, "alive" elements (Dynamic Island), interruptible gestures, decorative mouse-tracking.

```js
// Apple-style (easier to reason about) — recommended
{ type: "spring", duration: 0.5, bounce: 0.2 }

// Traditional physics (more control)
{ type: "spring", mass: 1, stiffness: 100, damping: 10 }
```

Keep bounce subtle (0.1–0.3); avoid bounce in most UI — reserve for drag-to-dismiss and playful interactions. Springs maintain velocity when interrupted (keyframes restart from zero), so they're ideal for gestures users may reverse mid-motion.

Mouse interactions: interpolate with `useSpring` rather than tying value directly to mouse position (direct = artificial, no momentum). Only do this when the motion is decorative.

## Interruptibility

CSS **transitions** can be interrupted and retargeted mid-animation; **keyframes** restart from zero. For anything triggered rapidly (toasts being added, toggles), transitions are smoother.

```css
/* Interruptible — good for dynamic UI */
.toast { transition: transform 400ms ease; }

/* Not interruptible — avoid for dynamic UI */
@keyframes slideIn { from { transform: translateY(100%); } to { transform: translateY(0); } }
```

Use `@starting-style` for entry without JS:

```css
.toast {
  opacity: 1; transform: translateY(0);
  transition: opacity 400ms ease, transform 400ms ease;
  @starting-style { opacity: 0; transform: translateY(100%); }
}
```

Legacy fallback: `useEffect(() => setMounted(true), [])` + `data-mounted` attribute.

## Asymmetric timing

Slow where the user is deciding, fast where the system responds.

```css
.overlay { transition: clip-path 200ms var(--ease-out); }            /* release: fast */
.button:active .overlay { transition: clip-path 2s linear; }  /* press: slow, deliberate */
```

## Performance

- **Prefer `transform` and `opacity`** — they skip layout/paint and run on the GPU; `clip-path` and measured height (accordions) are the documented exceptions. `padding`/`margin`/`height`/`width`/`top`/`left` trigger all three rendering steps.
- **Don't drive child transforms via a CSS variable on the parent** — it recalcs styles for all children. Set `transform` directly on the element.
  ```js
  element.style.setProperty('--swipe-amount', `${d}px`); // bad: recalc on all children
  element.style.transform = `translateY(${d}px)`;        // good: only this element
  ```
- **Motion shorthands are hardware-accelerated from `motion` 14.2.** Before 14.2, `x`/`y`/`scale` run on the main thread via rAF and drop frames under load, so on those versions upgrade or use the full transform string. Layout animations (`layout`, `layoutId`) run on the main thread in every version:
  ```jsx
  <motion.div animate={{ x: 100 }} />                          // motion 14.2+: hardware accelerated
  <motion.div animate={{ transform: "translateX(100px)" }} />  // hardware accelerated in every version
  ```
- **CSS animations beat JS under load** — they run off the main thread; rAF-based animations stutter while the browser loads/scripts/paints. Use CSS for predetermined motion, JS for dynamic/interruptible.
- **WAAPI** gives JS control with CSS performance (hardware-accelerated, interruptible, no library):
  ```js
  element.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
    { duration: 1000, fill: 'forwards', easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
  ```

## Transforms & clip-path

- **`translate` percentages** are relative to the element's own size — `translateY(100%)` moves by the element's height regardless of dimensions (how Sonner/Vaul position toasts/drawers). Prefer over hardcoded px.
- **`scale()` scales children too** (font, icons, content) — a feature for press feedback.
- **3D**: `rotateX/Y` + `transform-style: preserve-3d` for depth/orbit/flip without JS.
- **`clip-path: inset(t r b l)`** is a powerful animation tool: each value eats in from that side. Uses: reveal-on-scroll (`inset(0 0 100% 0)` → `inset(0 0 0 0)`), hold-to-delete overlay, seamless tab color transitions (duplicate + clip the active copy), comparison sliders.

## Gestures & drag

- **Momentum dismissal**: don't require crossing a distance threshold — compute velocity (`Math.abs(distance)/elapsedMs`); dismiss if `> ~0.11`. A flick should be enough.
- **Damping at boundaries**: dragging past a natural edge moves less the further you go (real things slow before stopping).
- **Pointer capture** once dragging starts, so it continues when the pointer leaves bounds.
- **Multi-touch protection**: ignore extra touch points after the drag begins (`if (isDragging) return`) — prevents jumps.
- **Friction over hard stops** — allow over-drag with rising resistance rather than an invisible wall.

## Masking imperfect crossfades

When a crossfade shows two overlapping states despite tuning easing/duration, add subtle `filter: blur(2px)` during the transition to blend them into one perceived transformation. Keep blur < 20px (heavy blur is expensive, especially Safari).

## Stagger

Stagger group entrances; 30–80ms between items. Longer delays feel slow. Stagger is decorative — never block interaction while it plays. For group entrances, follow `../choreograph/SKILL.md` (one entrance per container, non-uniform delays).

```css
.item { opacity: 0; transform: translateY(8px); animation: fadeIn 300ms var(--ease-out) forwards; }
.item:nth-child(2) { animation-delay: 50ms; }
.item:nth-child(3) { animation-delay: 90ms; }
@keyframes fadeIn { to { opacity: 1; transform: translateY(0); } }
```

## Accessibility

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation: fade 0.2s ease; } /* keep opacity/color, drop transform-based motion */
}
@keyframes fade { from { opacity: 0; } }
@media (hover: hover) and (pointer: fine) {
  .element:hover { transform: scale(1.05); } /* gate hover motion — touch fires false hovers on tap */
}
```

```jsx
const reduce = useReducedMotion();
const closedX = reduce ? 0 : '-100%';
```

Reduced motion means fewer and gentler animations, not zero — keep transitions that aid comprehension, remove movement/position changes.

## Debugging (recommend in reviews when feel is uncertain)

- **Slow motion**: bump duration 2–5× or use DevTools animation inspector. Check colors crossfade cleanly, easing doesn't stop abruptly, `transform-origin` is right, coordinated properties stay in sync.
- **Frame-by-frame**: Chrome DevTools Animations panel reveals timing drift between coordinated properties.
- **Real devices** for gestures (drawers, swipe) — connect a phone, hit the dev server by IP, use Safari remote devtools.
- **Fresh eyes next day** — imperfections invisible during development surface later.

## Cohesion

Match motion to the component's personality: playful can be bouncier; a professional dashboard should be crisp and fast. Sonner feels right partly because easing, duration, design, and even the name are in harmony — slightly slower, `ease` rather than `ease-out`, to feel elegant. Opacity + height in entering/exiting lists is trial and error; there's no formula — adjust until it feels right.

## Notas do projeto Bloome (`preview-visual-conversao`)

Exceções e regras aplicadas às 3 direções de home (ADR-039/ADR-040; camada
extra ADR-041; coreografia ADR-042). Valem junto com as regras gerais acima,
não no lugar delas.

- **Sem exceção de `ease-in`:** a única exceção histórica (queda das etiquetas
  da Fluxo, `cubic-bezier(0.55, 0.06, 0.68, 0.19)`) foi removida junto com as
  etiquetas na ADR-042. Todo o movimento usa `ease-out`/curva custom
  `cubic-bezier(0.23, 1, 0.32, 1)`, `ease` (cor) ou `linear` (scroll-driven,
  pan/zoom e barra de tempo).
- **Movimento longo permitido (narrativa/marketing, pausável):** Fluxo tem
  timeline WAAPI de 2s com botão pausar/retomar/rever; Cinema é scrub pelo
  scroll (sem duração de tempo, `view-timeline`, só
  `clip-path`/`transform`/`opacity`); Vitrine tem destaque rotativo de 4s
  (barra de tempo WAAPI pausável), wipe de 760ms e pan/zoom de 4200ms, com
  pausa e sem auto-avanço, wipe ou pan em reduced-motion.
- **Scroll-driven é CSS puro:** sem listener de scroll; fica dentro de
  `@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) { … } }`
  e a base CSS é o fallback estático acessível.
- **Pausa e foco:** carrossel nunca avança sobre o slide que contém o foco do
  teclado; slides inativos usam `inert` + `aria-hidden="true"`.
- **Verificação usada (Chromium headless via puppeteer-core local):**
  screenshots 1440×900 e 390×844 (fold, página inteira e estados), medidas de
  scrollWidth/innerWidth, estados computados (clip-path, transform, opacity,
  visibility), `prefers-reduced-motion` emulado, Tab/foco visível, atalhos
  1–3/←/→/R do picker e console/HTTP sem erros. Não cobre Firefox/Safari,
  leitores de tela, zoom 200% nem toque real — isso é teste humano.
- **Camada extra (ADR-041):** barra de progresso no header
  (`animation-timeline: scroll(root block)`), reveals `view()` com
  `entry 0% → 92%` (marca do footer `0% → 60%`) e parallax
  `cover 0% → 100%` (`translateY ±4%` + `scale(1.09)`), sempre em CSS puro
  dentro de `no-preference` + `@supports`; reveals só em wrappers/sections
  para não anular o hover dos cards; setas de CTA deslocam 3px em 180ms
  somente em `(hover: hover) and (pointer: fine)` e sem reduced-motion.
- **Vitrine (ADR-041, superada em parte pela ADR-042):** hero com keyframes de
  entrada (620/700ms) e slide ativo com texto em cascata; o filtro passou a
  usar FLIP na ADR-042.
- **Verificação da camada extra (ADR-041):** estados computados (progresso
  0 → 1, `li` opacity 0 → 1 ao rolar, 4 animações de filtro com estado final
  opacity 1/transform `none`), hover via `page.hover()`, reduced-motion com 0
  animações em `#stage *`, progresso `display: none`, sem overflow em 1440/390,
  console limpo.
- **Coreografia (ADR-042):**
  - Fluxo: hero de etiquetas removido; vitrine em atos com 3 peças reais
    (foto/nome/preço do banco), look e selo; timeline mestra WAAPI de 2s
    (clip-path + cascata + contadores sincronizados) com pausar/retomar/rever;
    marquee dirigido pelo scroll.
  - Cinema: títulos em máscara (`.cn-mask` + `translateY(112% → 0)`), H1 em
    2 linhas ao carregar e seções presas ao scroll; transição de cena no fim
    do filme (palco sticky recua `scale 1 → 0.9` e `clip-path round 0 → 28px`
    revelando o fundo do próximo ato); cards/passos em cascata por coluna;
    destaque em camadas (foto assenta, texto desliza).
  - Vitrine: wipe de entrada do slide (`clip-path`, 760ms) com o anterior
    visível até ser coberto; pan/zoom lento (`scale 1.05 → 1.13` +
    `translate3d`); nome em máscara; barra de tempo `.vt-rotador` (WAAPI 4s)
    como relógio do rotador no lugar do `setInterval` (pausa/retoma junto,
    reinicia no dot, segura com foco no slide, oculta em reduced-motion);
    filtros com FLIP (mede antes, aplica `hidden`, anima `translate(dx,dy) → 0`
    em 420ms; entrantes em cascata 340ms com atraso `min(i,6)×28ms`; cancela
    em refiltro/cleanup/reduced); parallax de ponteiro por `--vt-px/--vt-py`
    só em hover fino e sem reduced-motion.
  - Verificação (ADR-042): sem resíduos de etiqueta na Fluxo; 3 peças reais;
    pausa congela contadores; replay zera; marquee move com scroll; palco do
    Cinema `scale(1)` → `0.9875` → `0.9398` → `0.9` e `round 0 → 3.49 → 16.84 →
    28px`; títulos com transform final 0 e texto acessível; Vitrine barra
    4000ms com auto-avanço, pausa congelando (t≈1,1s), retomada avançando,
    dot reiniciando (t≈150ms); FLIP `todas→maré` = 4 animações de 420ms com
    `translate(0px, 1240.87px) → 0`, `maré→todas` = 4 FLIP + 12 entradas com
    atrasos 0…168ms, refiltro sem sobras; parallax `translate: -1.12% 0.84%`;
    reduced-motion com 0 animações nas 3 (antes/depois de rolar), barra
    oculta, sem auto-avanço/wipe/pan, filtro e dot sem animação; sem overflow
    1440/390; console limpo. Não cobre Firefox/Safari reais, leitores de tela,
    zoom 200%, toque real nem daltonismo.
- **Rodada UAU / foto-forward (ADR-044):** heróis com foto dominante na
  primeira dobra (Fluxo em 2 colunas com look 444×646; Cinema com foto quase em
  tela cheia + título sobreposto com gradiente `.cn-photo::after`; Vitrine com
  destaque 480px e, no mobile, foto antes dos CTAs via `display: contents`),
  filme do Cinema de 280vh → 200vh e paddings das seções reduzidos. Interação
  de ponteiro em camadas só em `(hover: hover) and (pointer: fine)` +
  no-preference: Fluxo (`--fx-px/--fx-py`, look −10/−8px, peças +7/+10/+5px,
  selo −5/−4px, entradas com `fill: 'backwards'` para liberar o `transform`),
  Cinema (`--cn-px/--cn-py` + `translate` ±1,2% na foto), Vitrine (tilt 3D
  ±2,5° em `perspective(1100px)`, brilho radial no `::after` com
  `--vt-hover` e `pointer-events: none`, foto `translate` ±1,8%). Reset no
  `pointerleave`/reduced/cleanup; reduced-motion com 0 animações e estados
  estáticos; suítes antigas + `test-comparador` OK em 1440/390.
