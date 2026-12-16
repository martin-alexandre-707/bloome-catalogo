/**
 * Variante CINEMA — interação de ponteiro na foto do filme.
 *
 * O filme em si é 100% CSS scroll-driven; este script só dá profundidade à
 * foto do palco: em (hover: hover) and (pointer: fine) e sem reduced-motion,
 * o ponteiro grava --cn-px/--cn-py (-1 a 1) no `.cn-film` e o CSS desloca a
 * imagem ±1,2% com `translate` (separado do `transform` do zoom/scroll).
 */
(function () {
    'use strict';

    window.VP = window.VP || {};

    window.VP.cinema = function initCinema(root) {
        if (!root) return undefined;
        const filme = root.querySelector('.cn-film');
        if (!filme) return undefined;

        const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
        const hoverQ = window.matchMedia('(hover: hover) and (pointer: fine)');

        function resetParallax() {
            filme.style.setProperty('--cn-px', '0');
            filme.style.setProperty('--cn-py', '0');
        }

        function onMove(evento) {
            if (reduceQ.matches || !hoverQ.matches) return;
            const rect = filme.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const px = Math.max(-1, Math.min(1, ((evento.clientX - rect.left) / rect.width) * 2 - 1));
            const py = Math.max(-1, Math.min(1, ((evento.clientY - rect.top) / rect.height) * 2 - 1));
            filme.style.setProperty('--cn-px', px.toFixed(3));
            filme.style.setProperty('--cn-py', py.toFixed(3));
        }

        function onReduceChange() {
            if (reduceQ.matches) resetParallax();
        }

        filme.addEventListener('pointermove', onMove);
        filme.addEventListener('pointerleave', resetParallax);
        if (reduceQ.addEventListener) reduceQ.addEventListener('change', onReduceChange);

        return function cleanupCinema() {
            filme.removeEventListener('pointermove', onMove);
            filme.removeEventListener('pointerleave', resetParallax);
            if (reduceQ.removeEventListener) reduceQ.removeEventListener('change', onReduceChange);
            resetParallax();
        };
    };
})();
