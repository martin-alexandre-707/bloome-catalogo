"""Superfície do comparador de versões da home (branch `preview-visual-conversao`).

Três direções visuais completas + a home atual de produção, atrás do seletor
da skill `prototype`: Atual (home de produção em iframe), Fluxo (movimento
gráfico), Cinema (foto dirigida pelo scroll) e Vitrine (conversão com destaque
e filtros).

A rota `/` (app.py) usa o mesmo harness com `inicial="atual"`; aqui em
`/prototipos` o padrão continua sendo Fluxo, como no modo teste original.
A home atual fica em `/home-atual` (rota `home_atual` no app.py) só para ser
exibida no iframe do comparador.
"""

from flask import Blueprint, render_template

import dados


prototipos_bp = Blueprint("prototipos", __name__)


@prototipos_bp.route("/prototipos")
def comparar():
    return render_template(
        "prototipos/harness.html",
        catalogos=dados.listar_catalogos(),
        inicial="fluxo",
    )
