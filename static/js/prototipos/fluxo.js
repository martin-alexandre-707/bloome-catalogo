/**
 * Variante FLUXO — vitrine do hero em atos (Web Animations API).
 *
 * Coreografia (linha do tempo mestre de 2s, pausável e com replay):
 *   1. O look entra por uma máscara (clip-path) e assenta (scale 1.06 → 1).
 *   2. As 3 peças reais (foto, nome e preço vindos do banco) chegam em
 *      cascata, cada uma com um leve giro, como peças postas numa bandeja.
 *   3. O selo "Feito à mão" entra e os contadores das 2 coleções sobem
 *      (0 → 12 e 0 → 4) sincronizados ao tempo da animação mestre.
 *
 * Propósito do movimento: apresentar as peças e coleções reais (vitrine),
 * não decorar. Usa só transform/opacity/clip-path. `prefers-reduced-motion`
 * mostra a composição final estática, sem animação e sem botão de pausa.
 */
(function () {
    'use strict';

    window.VP = window.VP || {};

    window.VP.fluxo = function initFluxo(root) {
        if (!root) return undefined;
        const visual = root.querySelector('[data-fx-visual]');
        if (!visual) return undefined;

        const look = visual.querySelector('[data-fx-ato="look"]');
        const pecas = [...visual.querySelectorAll('[data-fx-ato="peca"]')];
        const selo = visual.querySelector('[data-fx-ato="selo"]');
        const counts = [...visual.querySelectorAll('[data-fx-count]')];
        const playBtn = root.querySelector('[data-fx-play]');
        const hero = root.querySelector('.fx-hero');
        const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
        const hoverQ = window.matchMedia('(hover: hover) and (pointer: fine)');

        const DUR = 2000;
        const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
        const COUNT_FROM = 820;
        const COUNT_TO = 1650;
        const TEM_ANIMATE = typeof visual.animate === 'function';

        let anims = [];
        let rafId = 0;
        let paused = false;
        let finished = false;
        let destroyed = false;

        // Evita o "flash" do estado final antes de a timeline começar.
        visual.classList.add('fx-carregando');

        function stopRaf() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = 0;
        }

        function cancelAnims() {
            anims.forEach((a) => { try { a.cancel(); } catch (erro) { /* já cancelada */ } });
            anims = [];
        }

        function setCounts(final) {
            counts.forEach((el) => {
                const to = Number(el.dataset.to) || 0;
                el.textContent = final ? String(to) : '0';
            });
        }

        function updatePlayState() {
            if (!playBtn) return;
            if (finished) {
                playBtn.dataset.estado = 'fim';
                playBtn.setAttribute('aria-pressed', 'false');
                playBtn.setAttribute('aria-label', 'Rever a entrada da vitrine');
            } else if (paused) {
                playBtn.dataset.estado = 'pausado';
                playBtn.setAttribute('aria-pressed', 'true');
                playBtn.setAttribute('aria-label', 'Retomar a entrada da vitrine');
            } else {
                playBtn.dataset.estado = 'tocando';
                playBtn.setAttribute('aria-pressed', 'false');
                playBtn.setAttribute('aria-label', 'Pausar a entrada da vitrine');
            }
        }

        function tick() {
            stopRaf();
            const master = anims[0];
            const render = () => {
                if (destroyed) return;
                const t = master ? Number(master.currentTime || 0) : 0;
                const p = Math.min(1, Math.max(0, (t - COUNT_FROM) / (COUNT_TO - COUNT_FROM)));
                const eased = 1 - Math.pow(1 - p, 3);
                counts.forEach((el) => {
                    const to = Number(el.dataset.to) || 0;
                    el.textContent = String(Math.round(to * eased));
                });
                if (master && master.playState === 'finished') {
                    setCounts(true);
                    finished = true;
                    paused = false;
                    updatePlayState();
                    return;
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
            setCounts(false);
            visual.classList.remove('fx-carregando');
            visual.classList.add('fx-on');

            // Mestre invisível: só fornece o relógio (currentTime) para os
            // contadores e o estado "fim".
            const mestre = visual.animate(
                [{ opacity: 1 }, { opacity: 1 }],
                { duration: DUR, fill: 'both' }
            );
            anims.push(mestre);

            if (look) {
                anims.push(look.animate([
                    {
                        opacity: 0,
                        transform: 'scale(1.06)',
                        clipPath: 'inset(10% 10% 10% 10% round 26px)',
                        easing: EASE_OUT,
                    },
                    {
                        opacity: 1,
                        transform: 'scale(1)',
                        clipPath: 'inset(0% 0% 0% 0% round 26px)',
                        offset: 0.46,
                    },
                    {
                        opacity: 1,
                        transform: 'scale(1)',
                        clipPath: 'inset(0% 0% 0% 0% round 26px)',
                    },
                ], { duration: DUR, fill: 'backwards' }));
            }

            pecas.forEach((peca, i) => {
                const giro = i % 2 === 0 ? -2.4 : 2.2;
                anims.push(peca.animate([
                    { opacity: 0, transform: `translateY(26px) rotate(${giro}deg) scale(0.95)` },
                    { opacity: 1, transform: 'translateY(0px) rotate(0deg) scale(1)' },
                ], { duration: 640, delay: 230 + i * 120, easing: EASE_OUT, fill: 'backwards' }));
            });

            if (selo) {
                anims.push(selo.animate([
                    { opacity: 0, transform: 'translateY(14px) scale(0.92)' },
                    { opacity: 1, transform: 'translateY(0px) scale(1)' },
                ], { duration: 560, delay: 560, easing: EASE_OUT, fill: 'backwards' }));
            }

            updatePlayState();
            tick();
        }

        function applyStatic() {
            cancelAnims();
            stopRaf();
            paused = false;
            finished = true;
            visual.classList.remove('fx-carregando');
            visual.classList.add('fx-on');
            setCounts(true);
            updatePlayState();
        }

        function replay() {
            if (destroyed || reduceQ.matches || !TEM_ANIMATE) return;
            buildTimeline();
        }

        function onPlayClick() {
            if (destroyed) return;
            if (finished) { replay(); return; }
            paused = !paused;
            anims.forEach((a) => { if (paused) a.pause(); else a.play(); });
            if (paused) stopRaf();
            else tick();
            updatePlayState();
        }

        function onReduceChange() {
            if (destroyed) return;
            if (reduceQ.matches) {
                resetParallax();
                applyStatic();
            } else {
                replay();
            }
        }

        /* ---------- Parallax de ponteiro (profundidade entre as camadas) ---------- */
        function resetParallax() {
            if (!visual) return;
            visual.style.setProperty('--fx-px', '0');
            visual.style.setProperty('--fx-py', '0');
        }

        function onHeroMove(evento) {
            if (!hero || destroyed || reduceQ.matches || !hoverQ.matches) return;
            const rect = hero.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const px = Math.max(-1, Math.min(1, ((evento.clientX - rect.left) / rect.width) * 2 - 1));
            const py = Math.max(-1, Math.min(1, ((evento.clientY - rect.top) / rect.height) * 2 - 1));
            visual.style.setProperty('--fx-px', px.toFixed(3));
            visual.style.setProperty('--fx-py', py.toFixed(3));
        }

        if (hero) {
            hero.addEventListener('pointermove', onHeroMove);
            hero.addEventListener('pointerleave', resetParallax);
        }

        function start() {
            if (destroyed) return;
            if (reduceQ.matches || !TEM_ANIMATE) applyStatic();
            else buildTimeline();
        }

        playBtn?.addEventListener('click', onPlayClick);
        if (reduceQ.addEventListener) reduceQ.addEventListener('change', onReduceChange);
        start();

        return function cleanupFluxo() {
            destroyed = true;
            stopRaf();
            cancelAnims();
            if (hero) {
                hero.removeEventListener('pointermove', onHeroMove);
                hero.removeEventListener('pointerleave', resetParallax);
            }
            resetParallax();
            if (reduceQ.removeEventListener) reduceQ.removeEventListener('change', onReduceChange);
            playBtn?.removeEventListener('click', onPlayClick);
        };
    };
})();
