"""Superfície isolada de protótipos da home (branch `preview-visual-conversao`).

Três direções visuais completas atrás do seletor da skill `prototype`:
Fluxo (movimento gráfico), Cinema (foto dirigida pelo scroll) e Vitrine
(conversão com destaque e filtros).

Nada aqui é importado pelo site em produção. Ao promover a direção escolhida
para `templates/index.html`, este blueprint e a pasta `prototipos/` são
removidos (Fase 6 da skill).
"""

from flask import Blueprint, render_template

import dados


prototipos_bp = Blueprint("prototipos", __name__)


@prototipos_bp.route("/prototipos")
def comparar():
    return render_template(
        "prototipos/harness.html",
        catalogos=dados.listar_catalogos(),
    )
