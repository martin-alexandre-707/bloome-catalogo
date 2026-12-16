/**
 * Variante VITRINE — destaque rotativo + filtros com FLIP + parallax de ponteiro.
 *
 * - Destaque: a barra `vt-rotador` (WAAPI, linear, 4s) é o relógio do rotador.
 *   Ao terminar, avança para o próximo slide e recomeça; fica em pausa enquanto
 *   o foco do teclado está dentro do slide ativo. Dots (44px, aria-current)
 *   trocam na mão e reiniciam o relógio; botão pausar/retomar (aria-pressed +
 *   rótulo dinâmico) pausa/retoma a barra e a contagem. Em reduced-motion não
 *   há auto-avanço nem barra (a troca manual continua).
 * - Filtros: botões aria-pressed filtram cards por data-colecao via hidden.
 *   FLIP: mede a posição dos cards visíveis antes, aplica o filtro e anima os
 *   que ficaram do lugar antigo para o novo (translate); recém-visíveis entram
 *   em cascata. Refiltro/cleanup/reduced-motion cancelam tudo.
 * - Banda Cápsula Maré: aplica o filtro mare, rola até o catálogo (suave só
 *   sem reduced-motion) e leva o foco ao botão de filtro correspondente.
 * - Parallax de ponteiro: só em (hover: hover) and (pointer: fine) e sem
 *   reduced-motion; grava --vt-px/--vt-py no palco para a foto do slide ativo.
 */
(function () {
    'use strict';

    window.VP = window.VP || {};

    window.VP.vitrine = function initVitrine(root) {
        if (!root) return undefined;

        const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
        const hoverQ = window.matchMedia('(hover: hover) and (pointer: fine)');
        const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

        /* ---------- Destaque rotativo ---------- */
        const slides = [...root.querySelectorAll('[data-vt-slide]')];
        const dots = [...root.querySelectorAll('[data-vt-dot]')];
        const atualEl = root.querySelector('[data-vt-atual]');
        const pauseBtn = root.querySelector('[data-vt-pause]');
        const rotadorFill = root.querySelector('[data-vt-rotador]');
        const palco = root.querySelector('.vt-destaque__palco');
        const INTERVALO = 4000;
        let atual = Math.max(0, slides.findIndex((s) => s.hasAttribute('data-ativo')));
        let timer = 0;
        let timerAnim = null;
        let pausado = false;

        function mostrar(i) {
            if (!slides.length) return;
            atual = ((i % slides.length) + slides.length) % slides.length;
            slides.forEach((slide, j) => {
                const ativo = j === atual;
                slide.toggleAttribute('data-ativo', ativo);
                if (ativo) {
                    slide.removeAttribute('aria-hidden');
                    slide.removeAttribute('inert');
                } else {
                    slide.setAttribute('aria-hidden', 'true');
                    slide.setAttribute('inert', '');
                }
            });
            dots.forEach((dot, j) => {
                if (j === atual) dot.setAttribute('aria-current', 'true');
                else dot.removeAttribute('aria-current');
            });
            if (atualEl) atualEl.textContent = String(atual + 1).padStart(2, '0');
        }

        function limparIntervalo() {
            if (timer) {
                clearInterval(timer);
                timer = 0;
            }
        }

        function pararTimer() {
            limparIntervalo();
            if (timerAnim) {
                timerAnim.onfinish = null;
                try { timerAnim.cancel(); } catch (erro) { /* já cancelada */ }
                timerAnim = null;
            }
        }

        function avancarTimer() {
            if (pausado || reduceQ.matches) return;
            // Nunca esconde (inert) o slide que está com o foco do teclado:
            // reinicia a contagem e tenta de novo no próximo ciclo.
            const foco = document.activeElement;
            if (foco && slides[atual] && slides[atual].contains(foco)) {
                iniciarTimer();
                return;
            }
            mostrar(atual + 1);
            iniciarTimer();
        }

        function iniciarTimer() {
            pararTimer();
            if (pausado || reduceQ.matches || slides.length < 2) return;
            if (rotadorFill && typeof rotadorFill.animate === 'function') {
                timerAnim = rotadorFill.animate(
                    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
                    { duration: INTERVALO, easing: 'linear' }
                );
                timerAnim.onfinish = () => {
                    timerAnim = null;
                    avancarTimer();
                };
            } else {
                timer = window.setInterval(avancarTimer, INTERVALO);
            }
        }

        function atualizarBotaoPausa() {
            if (!pauseBtn) return;
            pauseBtn.setAttribute('aria-pressed', pausado ? 'true' : 'false');
            pauseBtn.setAttribute('aria-label', pausado ? 'Retomar destaque automático' : 'Pausar destaque automático');
            const txt = pauseBtn.querySelector('[data-vt-pause-txt]');
            if (txt) txt.textContent = pausado ? 'Retomar' : 'Pausar';
        }

        function onDotClick(evento) {
            const i = Number(evento.currentTarget.dataset.vtDot);
            if (Number.isNaN(i)) return;
            mostrar(i);
            iniciarTimer();
        }

        function onPauseClick() {
            pausado = !pausado;
            atualizarBotaoPausa();
            if (pausado) {
                if (timerAnim) timerAnim.pause();
                limparIntervalo();
            } else if (timerAnim && timerAnim.playState === 'paused') {
                timerAnim.play();
            } else {
                iniciarTimer();
            }
        }

        function onReduceChange() {
            if (reduceQ.matches) {
                pararTimer();
                cancelarAnimacoesCards();
                resetParallax();
            } else {
                iniciarTimer();
            }
        }

        /* ---------- Parallax de ponteiro no palco ---------- */
        function resetParallax() {
            if (!palco) return;
            palco.style.setProperty('--vt-px', '0');
            palco.style.setProperty('--vt-py', '0');
            palco.style.setProperty('--vt-hover', '0');
        }

        function onPalcoMove(evento) {
            if (!palco || reduceQ.matches || !hoverQ.matches) return;
            const rect = palco.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const px = Math.max(-1, Math.min(1, ((evento.clientX - rect.left) / rect.width) * 2 - 1));
            const py = Math.max(-1, Math.min(1, ((evento.clientY - rect.top) / rect.height) * 2 - 1));
            palco.style.setProperty('--vt-px', px.toFixed(3));
            palco.style.setProperty('--vt-py', py.toFixed(3));
            palco.style.setProperty('--vt-hover', '1');
        }

        if (palco) {
            palco.addEventListener('pointermove', onPalcoMove);
            palco.addEventListener('pointerleave', resetParallax);
        }

        dots.forEach((dot) => dot.addEventListener('click', onDotClick));
        if (pauseBtn) pauseBtn.addEventListener('click', onPauseClick);
        if (reduceQ.addEventListener) reduceQ.addEventListener('change', onReduceChange);
        mostrar(atual);
        atualizarBotaoPausa();
        iniciarTimer();

        /* ---------- Filtros do catálogo (FLIP) ---------- */
        const filtros = [...root.querySelectorAll('[data-vt-filtro]')];
        const cards = [...root.querySelectorAll('[data-vt-card]')];
        const status = root.querySelector('[data-vt-status]');
        const catalogo = root.querySelector('#vt-catalogo');
        const rotulos = {};
        let cardAnims = [];

        filtros.forEach((btn) => {
            rotulos[btn.dataset.vtFiltro] = btn.dataset.vtRotulo || btn.dataset.vtFiltro;
        });

        function cancelarAnimacoesCards() {
            cardAnims.forEach((anim) => { try { anim.cancel(); } catch (erro) { /* já cancelada */ } });
            cardAnims = [];
        }

        function aplicarFiltro(nome, animar) {
            const valido = filtros.some((b) => b.dataset.vtFiltro === nome) ? nome : 'todas';
            filtros.forEach((btn) => {
                btn.setAttribute('aria-pressed', btn.dataset.vtFiltro === valido ? 'true' : 'false');
            });
            cancelarAnimacoesCards();

            const podeAnimar = animar === true && !reduceQ.matches;
            const antes = new Map();
            if (podeAnimar) {
                cards.forEach((card) => {
                    if (!card.hidden) antes.set(card, card.getBoundingClientRect());
                });
            }

            cards.forEach((card) => {
                const mostrarCard = valido === 'todas' || card.dataset.colecao === valido;
                card.hidden = !mostrarCard;
            });

            let visiveis = 0;
            const movimentos = [];
            const entrantes = [];
            cards.forEach((card) => {
                if (card.hidden) return;
                visiveis += 1;
                if (!podeAnimar) return;
                const alvo = card.querySelector('.vt-card') || card;
                if (typeof alvo.animate !== 'function') return;
                const antesRect = antes.get(card);
                if (antesRect) {
                    const depois = card.getBoundingClientRect();
                    const dx = antesRect.left - depois.left;
                    const dy = antesRect.top - depois.top;
                    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) movimentos.push({ alvo, dx, dy });
                } else {
                    entrantes.push(alvo);
                }
            });

            if (podeAnimar) {
                // FLIP: cada card que ficou visível desliza da posição antiga
                // para a nova (translate puro); quem acabou de aparecer entra
                // em cascata com fade + subida curta.
                movimentos.forEach(({ alvo, dx, dy }) => {
                    cardAnims.push(alvo.animate(
                        [
                            { transform: `translate(${dx}px, ${dy}px)` },
                            { transform: 'translate(0px, 0px)' },
                        ],
                        { duration: 420, easing: EASE_OUT }
                    ));
                });
                entrantes.forEach((alvo, i) => {
                    const atraso = Math.min(i, 6) * 28;
                    cardAnims.push(alvo.animate([
                        { opacity: 0, transform: 'translateY(12px) scale(0.985)' },
                        { opacity: 1, transform: 'none' },
                    ], { duration: 340, delay: atraso, easing: EASE_OUT, fill: 'backwards' }));
                });
            }

            if (status) {
                const sufixo = valido === 'todas' ? ' no total' : ' — ' + (rotulos[valido] || valido);
                status.textContent = 'Mostrando ' + visiveis + (visiveis === 1 ? ' peça' : ' peças') + sufixo + '.';
            }
            return visiveis;
        }

        function onFiltroClick(evento) {
            aplicarFiltro(evento.currentTarget.dataset.vtFiltro, true);
        }

        filtros.forEach((btn) => btn.addEventListener('click', onFiltroClick));

        /* ---------- Banda Cápsula Maré → filtra e foca o filtro ---------- */
        const mareBtns = [...root.querySelectorAll('[data-vt-mare]')];
        const botaoFiltroMare = filtros.find((b) => b.dataset.vtFiltro === 'mare');

        function onMareClick() {
            aplicarFiltro('mare', true);
            if (botaoFiltroMare) botaoFiltroMare.focus({ preventScroll: true });
            if (catalogo) {
                catalogo.scrollIntoView({
                    behavior: reduceQ.matches ? 'auto' : 'smooth',
                    block: 'start',
                });
            }
        }

        mareBtns.forEach((btn) => btn.addEventListener('click', onMareClick));

        return function cleanupVitrine() {
            pararTimer();
            cancelarAnimacoesCards();
            dots.forEach((dot) => dot.removeEventListener('click', onDotClick));
            if (pauseBtn) pauseBtn.removeEventListener('click', onPauseClick);
            if (reduceQ.removeEventListener) reduceQ.removeEventListener('change', onReduceChange);
            if (palco) {
                palco.removeEventListener('pointermove', onPalcoMove);
                palco.removeEventListener('pointerleave', resetParallax);
            }
            resetParallax();
            filtros.forEach((btn) => btn.removeEventListener('click', onFiltroClick));
            mareBtns.forEach((btn) => btn.removeEventListener('click', onMareClick));
        };
    };
})();
