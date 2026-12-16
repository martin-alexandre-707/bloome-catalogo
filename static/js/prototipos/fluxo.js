/**
 * Variante FLUXO — animação do hero em Web Animations API (WAAPI).
 *
 * Coreografia (uma linha do tempo por etiqueta, tudo pausável):
 *   1. Queda  (offsets 0 → 0.30): cada etiqueta cai de cima do palco com
 *      gravidade (acelera) e rotação até uma posição solta na "pilha".
 *   2. Repouso (0.30 → ~0.45): o caos fica em cena por um instante.
 *   3. Organização (~0.45 → ~0.77): as etiquetas voam, em onda não uniforme,
 *      para os slots das duas coleções; contadores sobem; o banner entra.
 *
 * Propósito do movimento: explicar (16 peças soltas viram um catálogo
 * organizado em 2 coleções). Frequência: primeira visita / marketing.
 * Usa só transform/opacity; nada de layout por frame. `prefers-reduced-motion`
 * mostra o estado final estático, sem animação.
 */
(function () {
    'use strict';

    window.VP = window.VP || {};

    function mulberry32(a) {
        return function () {
            a |= 0;
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    window.VP.fluxo = function initFluxo(root) {
        if (!root) return undefined;
        const visual = root.querySelector('[data-fx-visual]');
        if (!visual) return undefined;

        const tags = [...visual.querySelectorAll('[data-fx-tag]')];
        if (!tags.length) return undefined;
        const slots = new Map(
            [...visual.querySelectorAll('[data-fx-slot]')].map((s) => [s.dataset.fxSlot, s])
        );
        const racks = [...visual.querySelectorAll('.fx-rack')];
        const counts = [...visual.querySelectorAll('[data-fx-count]')];
        const banner = visual.querySelector('[data-fx-banner]');
        const playBtn = root.querySelector('[data-fx-play]');
        const marquee = root.querySelector('[data-fx-marquee]');
        const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');

        const DUR = 3200;
        const FALL_END = 0.30;
        const HOLD_START = 0.45;
        const MOVE = 0.21;
        const FALL_EASE = 'cubic-bezier(0.55, 0.06, 0.68, 0.19)'; // gravidade: acelera até o repouso
        const MOVE_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';       // chegada: ease-out forte
        const ENTER_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

        let anims = [];
        let rafId = 0;
        let paused = false;
        let finished = false;
        let layout = null;
        let destroyed = false;
        let started = false;
        let resizeTimer = 0;
        let io = null;
        let ro = null;

        function computeLayout() {
            const vr = visual.getBoundingClientRect();
            const W = Math.max(vr.width, 1);
            const H = Math.max(vr.height, 1);
            const tagW = tags[0].offsetWidth || 68;
            const tagH = tags[0].offsetHeight || 46;
            const rnd = mulberry32(20261216);
            const scattered = new Map();
            const organized = new Map();
            const areaLeft = W * 0.06;
            const areaRight = Math.max(areaLeft + tagW, W * 0.84 - tagW);
            const areaTop = 4;
            const areaBottom = Math.max(areaTop + tagH, H - 76 - tagH);

            tags.forEach((tag) => {
                const slug = tag.dataset.fxTag;
                const x = areaLeft + rnd() * (areaRight - areaLeft);
                const y = areaTop + rnd() * (areaBottom - areaTop);
                const rot = rnd() * 56 - 28;
                const scaleS = 1.16;
                const startX = x + (rnd() * 90 - 45);
                const startY = -(tagH * 2) - rnd() * H * 0.6;
                const startRot = rot + (rnd() * 70 - 35);
                scattered.set(slug, {
                    start: `translate(${startX.toFixed(1)}px, ${startY.toFixed(1)}px) rotate(${startRot.toFixed(1)}deg) scale(${scaleS})`,
                    pile: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${scaleS})`,
                });

                let ox = x;
                let oy = y;
                const slot = slots.get(slug);
                if (slot) {
                    const sr = slot.getBoundingClientRect();
                    ox = sr.left - vr.left + (sr.width - tagW) / 2;
                    oy = sr.top - vr.top + (sr.height - tagH) / 2;
                }
                organized.set(slug, `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) rotate(0deg) scale(1)`);
            });
            return { scattered, organized, W, H };
        }

        function stopRaf() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = 0;
        }

        function cancelAnims() {
            anims.forEach((a) => { try { a.cancel(); } catch (erro) { /* já cancelada */ } });
            anims = [];
        }

        function updatePlayState() {
            if (!playBtn) return;
            if (finished) {
                playBtn.dataset.estado = 'fim';
                playBtn.setAttribute('aria-pressed', 'false');
                playBtn.setAttribute('aria-label', 'Rever animação das etiquetas');
            } else if (paused) {
                playBtn.dataset.estado = 'pausado';
                playBtn.setAttribute('aria-pressed', 'true');
                playBtn.setAttribute('aria-label', 'Retomar animação das etiquetas');
            } else {
                playBtn.dataset.estado = 'tocando';
                playBtn.setAttribute('aria-pressed', 'false');
                playBtn.setAttribute('aria-label', 'Pausar animação das etiquetas');
            }
        }

        function tick() {
            stopRaf();
            const master = anims[0];
            const countFrom = DUR * (HOLD_START + 0.02);
            const countTo = DUR * 0.80;
            const render = () => {
                if (destroyed) return;
                const t = master ? Number(master.currentTime || 0) : 0;
                const p = Math.min(1, Math.max(0, (t - countFrom) / (countTo - countFrom)));
                const eased = 1 - Math.pow(1 - p, 3);
                counts.forEach((el) => {
                    const to = Number(el.dataset.to) || 0;
                    el.textContent = String(Math.round(to * eased));
                });
                const allDone = anims.length > 0 && anims.every((a) => a.playState === 'finished');
                if (allDone || p >= 1) {
                    if (allDone) {
                        counts.forEach((el) => { el.textContent = String(Number(el.dataset.to) || 0); });
                        finished = true;
                        paused = false;
                        updatePlayState();
                        return;
                    }
                }
                rafId = requestAnimationFrame(render);
            };
            render();
        }

        function buildTimeline() {
            cancelAnims();
            stopRaf();
            paused = false;
            finished = false;
            const rnd = mulberry32(4242);
            const mareCount = tags.filter((t) => t.classList.contains('fx-tag--mare')).length;
            const bloomeCount = tags.length - mareCount;

            tags.forEach((tag, i) => {
                const slug = tag.dataset.fxTag;
                const sc = layout.scattered.get(slug);
                const org = layout.organized.get(slug);
                const isMare = tag.classList.contains('fx-tag--mare');
                const fallDelay = Math.round(rnd() * 320);
                const local = isMare ? i - bloomeCount : i;
                // Onda não uniforme: o catálogo abre em leque; a Cápsula Maré entra em bloco logo depois.
                const step = isMare
                    ? 0.05 + local * 0.018
                    : 0.01 * Math.pow(local, 1.22) * 0.32;
                const s = Math.min(HOLD_START + step, 0.68);
                const e = Math.min(s + MOVE, 0.96);
                anims.push(tag.animate([
                    { transform: sc.start, offset: 0, easing: FALL_EASE },
                    { transform: sc.pile, offset: FALL_END },
                    { transform: sc.pile, offset: s, easing: MOVE_EASE },
                    { transform: org, offset: e },
                    { transform: org, offset: 1 },
                ], { duration: DUR, delay: fallDelay, fill: 'both' }));
            });

            const organizeAt = Math.round(DUR * HOLD_START);
            racks.forEach((rack, i) => {
                anims.push(rack.animate(
                    [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0px)' }],
                    { duration: 420, delay: organizeAt + i * 110, easing: ENTER_EASE, fill: 'both' }
                ));
            });
            if (banner) {
                anims.push(banner.animate(
                    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0px)' }],
                    { duration: 360, delay: Math.round(DUR * (HOLD_START + 0.26)), easing: ENTER_EASE, fill: 'both' }
                ));
            }
            updatePlayState();
            tick();
        }

        function clearStatic() {
            tags.forEach((tag) => { tag.style.transform = ''; });
            racks.forEach((rack) => { rack.style.opacity = ''; rack.style.transform = ''; });
            if (banner) { banner.style.opacity = ''; banner.style.transform = ''; }
        }

        function applyStatic() {
            cancelAnims();
            stopRaf();
            paused = false;
            finished = true;
            counts.forEach((el) => { el.textContent = String(Number(el.dataset.to) || 0); });
            tags.forEach((tag) => { tag.style.transform = layout.organized.get(tag.dataset.fxTag); });
            racks.forEach((rack) => { rack.style.opacity = '1'; rack.style.transform = 'none'; });
            if (banner) { banner.style.opacity = '1'; banner.style.transform = 'none'; }
            updatePlayState();
        }

        function replay() {
            if (destroyed || !started || reduceQ.matches) return;
            layout = computeLayout();
            buildTimeline();
        }

        function onPlayClick() {
            if (destroyed) return;
            if (finished) { replay(); return; }
            paused = !paused;
            anims.forEach((a) => { if (paused) a.pause(); else a.play(); });
            updatePlayState();
        }

        function onReduceChange() {
            if (!started || destroyed) return;
            layout = computeLayout();
            if (reduceQ.matches) {
                tags.forEach((tag) => { tag.style.transform = layout.organized.get(tag.dataset.fxTag); });
                applyStatic();
            } else {
                clearStatic();
                buildTimeline();
            }
        }

        function start() {
            if (destroyed || started || !visual.isConnected) return;
            started = true;
            layout = computeLayout();
            visual.classList.add('fx-on');
            if (reduceQ.matches) applyStatic();
            else buildTimeline();
        }

        playBtn?.addEventListener('click', onPlayClick);
        if (reduceQ.addEventListener) reduceQ.addEventListener('change', onReduceChange);

        // Espera as fontes (ou 900ms, o que vier primeiro) para o layout do
        // hero não mudar no meio da queda.
        const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        Promise.race([fonts, new Promise((res) => setTimeout(res, 900))]).then(start);

        // Recalcula posições quando o palco muda de tamanho (resize/zoom).
        if ('ResizeObserver' in window) {
            ro = new ResizeObserver(() => {
                if (!started || destroyed) return;
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    if (destroyed || !started) return;
                    layout = computeLayout();
                    if (reduceQ.matches) {
                        tags.forEach((tag) => { tag.style.transform = layout.organized.get(tag.dataset.fxTag); });
                        applyStatic();
                    } else if (finished || paused) {
                        applyStatic();
                    } else {
                        buildTimeline();
                    }
                }, 180);
            });
            ro.observe(visual);
        }

        // Pausa o letreiro (marquee) quando ele sai da tela.
        if (marquee && 'IntersectionObserver' in window) {
            io = new IntersectionObserver((entradas) => {
                entradas.forEach((entrada) => {
                    marquee.dataset.paused = entrada.isIntersecting ? 'false' : 'true';
                });
            }, { threshold: 0 });
            io.observe(marquee);
        }

        return function cleanupFluxo() {
            destroyed = true;
            stopRaf();
            cancelAnims();
            clearTimeout(resizeTimer);
            if (ro) ro.disconnect();
            if (io) io.disconnect();
            if (reduceQ.removeEventListener) reduceQ.removeEventListener('change', onReduceChange);
            playBtn?.removeEventListener('click', onPlayClick);
        };
    };
})();
