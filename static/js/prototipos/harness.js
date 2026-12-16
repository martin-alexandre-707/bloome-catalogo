/**
 * Harness do comparador de protótipos (skill `prototype`, PICKER.md).
 * Mantém o pill do picker (spec verbatim) e troca a variante montada no palco.
 * Teclas: 1–3, ←/→ trocam; R remonta a variante atual (replay).
 */
(function () {
    'use strict';

    const tplIds = ['tpl-fluxo', 'tpl-cinema', 'tpl-vitrine'];
    const nomes = ['fluxo', 'cinema', 'vitrine'];
    const html = tplIds.map((id) => document.getElementById(id).innerHTML);

    const stage = document.getElementById('stage');
    const picker = document.querySelector('.proto-picker');
    const highlight = picker.querySelector('.proto-picker-highlight');
    const items = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
    const replay = picker.querySelector('.proto-picker-replay');

    let current = 0;
    let cleanup = null;
    let mountId = 0;

    function moveHighlight() {
        const el = items[current];
        highlight.style.width = el.offsetWidth + 'px';
        highlight.style.transform = `translateX(${el.offsetLeft}px)`;
    }

    function limpar() {
        if (typeof cleanup === 'function') {
            try { cleanup(); } catch (erro) { /* limpeza nunca deve travar a troca */ }
        }
        cleanup = null;
    }

    function mount(i) {
        limpar();
        mountId += 1;
        const meuId = mountId;
        window.scrollTo(0, 0);
        stage.innerHTML = '';
        // Limpa primeiro e renderiza no próximo frame para as animações de
        // entrada rodarem de novo (o contrato do picker pede re-mount).
        requestAnimationFrame(() => {
            if (meuId !== mountId) return;
            stage.innerHTML = html[i];
            const init = window.VP && window.VP[nomes[i]];
            if (typeof init === 'function') {
                cleanup = init(stage.firstElementChild) || null;
            }
        });
    }

    function setActive(i) {
        if (i < 0 || i >= html.length) return;
        current = i;
        items.forEach((el, j) => {
            el.toggleAttribute('data-active', j === i);
            if (j === i) el.setAttribute('aria-current', 'true');
            else el.removeAttribute('aria-current');
        });
        moveHighlight();
        const url = new URL(location.href);
        url.searchParams.set('v', i + 1);
        history.replaceState(null, '', url);
        mount(i);
    }

    items.forEach((el, i) => el.addEventListener('click', () => setActive(i)));
    replay?.addEventListener('click', () => mount(current));
    window.addEventListener('resize', moveHighlight);

    document.addEventListener('keydown', (e) => {
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= html.length) setActive(num - 1);
        else if (e.key === 'ArrowRight') setActive((current + 1) % html.length);
        else if (e.key === 'ArrowLeft') setActive((current - 1 + html.length) % html.length);
        else if (e.key === 'r' || e.key === 'R') mount(current);
    });

    const pedido = parseInt(new URLSearchParams(location.search).get('v'), 10);
    setActive(pedido >= 1 && pedido <= html.length ? pedido - 1 : 0);
    // Ativa o deslize do destaque só depois do primeiro paint (carga não anima).
    requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
})();
