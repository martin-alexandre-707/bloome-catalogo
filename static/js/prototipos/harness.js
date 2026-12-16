/**
 * Harness do comparador de versões da home (skill `prototype`, PICKER.md).
 *
 * Variantes: Atual (home de produção em iframe, `/home-atual`), Fluxo, Cinema
 * e Vitrine (documentos completos nos <template>). O pill do picker é o chrome
 * verbatim da skill; o palco troca a variante sem transição.
 *
 * Teclas: 0–3 (0 = Atual, 1 = Fluxo, 2 = Cinema, 3 = Vitrine — mantém os
 * atalhos 1–3 do modo teste), ←/→ alternam na ordem do picker, R remonta a
 * variante atual (replay). O iframe da "Atual" encaminha as mesmas teclas e
 * reescreve links internos "/" para "/home-atual" para a navegação não escapar
 * para o comparador.
 *
 * URL: ?v=0 Atual, ?v=1 Fluxo, ?v=2 Cinema, ?v=3 Vitrine. Sem ?v=, usa o
 * data-inicial do picker (atual em `/`, fluxo em `/prototipos`).
 */
(function () {
    'use strict';

    const variantes = [
        { nome: 'atual', v: 0, tpl: null },
        { nome: 'fluxo', v: 1, tpl: 'tpl-fluxo' },
        { nome: 'cinema', v: 2, tpl: 'tpl-cinema' },
        { nome: 'vitrine', v: 3, tpl: 'tpl-vitrine' },
    ];
    const html = variantes.map((variante) => (variante.tpl ? document.getElementById(variante.tpl).innerHTML : ''));

    const stage = document.getElementById('stage');
    const frame = document.getElementById('proto-atual');
    const picker = document.querySelector('.proto-picker');
    const highlight = picker.querySelector('.proto-picker-highlight');
    const items = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
    const replay = picker.querySelector('.proto-picker-replay');
    const frameSrc = frame ? frame.dataset.src : '';

    let current = 0;
    let cleanup = null;
    let mountId = 0;

    function moveHighlight() {
        const el = items[current];
        if (!el) return;
        highlight.style.width = el.offsetWidth + 'px';
        highlight.style.transform = `translateX(${el.offsetLeft}px)`;
    }

    function limpar() {
        if (typeof cleanup === 'function') {
            try { cleanup(); } catch (erro) { /* limpeza nunca deve travar a troca */ }
        }
        cleanup = null;
    }

    function atualSrcCarregado() {
        try {
            const win = frame.contentWindow;
            if (!win) return false;
            const alvo = new URL(frameSrc, location.href);
            return win.location.pathname === alvo.pathname;
        } catch (erro) {
            return false;
        }
    }

    function prepararIframe() {
        if (!frame) return;
        try {
            const doc = frame.contentDocument;
            if (!doc) return;
            // Se por algum motivo o iframe caiu no próprio comparador, volta
            // para a home atual (evita comparador dentro de comparador).
            if (doc.querySelector('.proto-picker')) {
                frame.src = frameSrc;
                return;
            }
            // Links para "/" (logo, Início, CTA da home e de páginas internas)
            // apontam para a home de produção atual, não para o comparador.
            doc.querySelectorAll('a[href]').forEach((link) => {
                const href = link.getAttribute('href');
                if (href === '/' || href === '/prototipos') link.setAttribute('href', frameSrc);
                else if (href && href.startsWith('/#')) link.setAttribute('href', frameSrc + href.slice(1));
            });
            doc.addEventListener('keydown', aoTeclar);
        } catch (erro) { /* iframe ainda carregando */ }
    }

    function mount(i, recarregar) {
        limpar();
        mountId += 1;
        const meuId = mountId;
        const variante = variantes[i];
        window.scrollTo(0, 0);

        if (variante.nome === 'atual') {
            stage.hidden = true;
            stage.innerHTML = '';
            if (frame) {
                frame.hidden = false;
                if (recarregar || !atualSrcCarregado()) {
                    frame.src = frameSrc;
                } else {
                    try { frame.contentWindow.scrollTo(0, 0); } catch (erro) { /* sem acesso ainda */ }
                }
            }
            return;
        }

        if (frame) frame.hidden = true;
        stage.hidden = false;
        stage.innerHTML = '';
        // Limpa primeiro e renderiza no próximo frame para as animações de
        // entrada rodarem de novo (o contrato do picker pede re-mount).
        requestAnimationFrame(() => {
            if (meuId !== mountId) return;
            stage.innerHTML = html[i];
            const init = window.VP && window.VP[variante.nome];
            if (typeof init === 'function') {
                cleanup = init(stage.firstElementChild) || null;
            }
        });
    }

    function setActive(i) {
        if (i < 0 || i >= variantes.length) return;
        current = i;
        items.forEach((el, j) => {
            el.toggleAttribute('data-active', j === i);
            if (j === i) el.setAttribute('aria-current', 'true');
            else el.removeAttribute('aria-current');
        });
        moveHighlight();
        const url = new URL(location.href);
        url.searchParams.set('v', String(variantes[i].v));
        history.replaceState(null, '', url);
        mount(i);
    }

    function aoTeclar(e) {
        if (!e || e.defaultPrevented) return;
        const alvo = e.target;
        if (alvo && (/^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName || '') || alvo.isContentEditable)) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key.length === 1 && /^[0-3]$/.test(e.key)) {
            const alvoIdx = variantes.findIndex((variante) => variante.v === Number(e.key));
            if (alvoIdx >= 0) setActive(alvoIdx);
            return;
        }
        if (e.key === 'ArrowRight') setActive((current + 1) % variantes.length);
        else if (e.key === 'ArrowLeft') setActive((current - 1 + variantes.length) % variantes.length);
        else if (e.key === 'r' || e.key === 'R') {
            if (current === 0) mount(0, true);
            else mount(current);
        }
    }

    items.forEach((el, i) => el.addEventListener('click', () => setActive(i)));
    replay?.addEventListener('click', () => {
        if (current === 0) mount(0, true);
        else mount(current);
    });
    window.addEventListener('resize', moveHighlight);
    document.addEventListener('keydown', aoTeclar);
    frame?.addEventListener('load', prepararIframe);

    const bruto = new URLSearchParams(location.search).get('v');
    let inicial = variantes.findIndex((variante) => variante.nome === (picker.dataset.inicial || 'fluxo'));
    if (inicial < 0) inicial = 0;
    if (bruto !== null && bruto !== '') {
        const pedido = parseInt(bruto, 10);
        const achado = variantes.findIndex((variante) => variante.v === pedido);
        if (achado >= 0) inicial = achado;
    }
    setActive(inicial);
    // Ativa o deslize do destaque só depois do primeiro paint (carga não anima).
    requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
})();
