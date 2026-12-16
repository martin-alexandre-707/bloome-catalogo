# Design System — Bloome (derivado do Catálogo em PDF)

> **Fonte primária:** `_interno/referencias/Catalogo-BLOOME.pdf` (12 páginas, Canva,
> 810×1440 px), da dona da loja. O PDF não é versionado (fica em `_interno/`, que
> está no `.gitignore`). Cores e fontes abaixo foram extraídas diretamente dele
> (spans de texto, fills de vetor e fontes embutidas) — não foram inventadas.
>
> **Leitura crítica:** o PDF é a base da marca feita pela dona, mas tem
> inconsistências típicas de material amador (ex.: 6 famílias de fonte misturadas,
> títulos em #CB9398 sobre #E8DEDC com contraste 1,95:1 — reprova AA). Este
> documento **preserva os átomos da marca** e **refina** o uso para um sistema
> coerente, moderno e acessível (WCAG 2.1 AA).

## 1. O que existe no PDF (átomos originais)

| Elemento | Original no PDF | Observação |
| --- | --- | --- |
| Logo / lockup | script "Catálogo" (fonte MoonTime) + "BLOOME" em serifa condensada (TanHarmony) + estrela ✦ de 4 pontas | repetido na capa e na página da Cápsula ("Cápsula" script + "BLOOME" serifa creme-ouro) |
| Cores de marca | vinho `#772E3F`; creme `#E8DEDC`; malva `#B98E98`; rosé `#CB9398`; texto de produto `#8D6569`; taupe de preço `#A47963` / `#967156` | página final usa vinho `#772E3F` + painéis `#B98E98` + texto `#E8DEDC` |
| Cores de variação | preto `#000000`, marrom `#402A1A`, vinho `#771919`, oliva `#4C604F`, dourado `#DBD287` | bolinhas ao lado de cada foto |
| Cápsula Maré | azul-pervinca `#6989D3`, creme-ouro `#DBD287`, dourado `#E6A82E`, texto `#747352`, fundo das fotos `#E8E5DB` | página 5 (script azul + BLOOME creme-ouro sobre foto do pôr do sol) e página 6 |
| Fontes | MoonTime (script), TanHarmony (serifa display), CerebriSans (sans geométrica dos títulos), Lato (texto corrido) | todas pagas/de Canva; equivalentes livres na coluna ao lado |
| Estrela ✦ | estrela de 4 pontas vazada (sticker) ao lado do wordmark | usar como ornamento (não como ícone de UI) |
| Colagem | papel rasgado com fita, seta desenhada, script sobreposto ("Catálogo") | página 7 — expressa o "feito à mão"; usar com parcimônia |
| Pingentes | 19 fotos de pingentes dourados (p8–p10): coração, olho grego, São Bento, medalha, gota, cruz, estrela do mar, estrela, sol, concha com pérola, peixe colorido, peixe dourado, espinha de peixe, peixinho, concha na fita, ferraduras, letras H/L/E | recortados para `static/imgs/pingentes/*.jpg` |
| Fotos de lifestyle | 2 modelos (capa, `hero-bloome.jpg`) + 2 looks extras (`look-vermelho.jpg`, `look-preto.jpg`) + Cápsula Maré (`capsula-mare.jpg`, `mare-sol.jpg`) | já versionados em `static/imgs/` |

**Textos reais da dona (usar como fonte de copy):**
- "MONTE COMO PREFERIR! TODAS AS PEÇAS SÃO PERSONALIZÁVEIS! ESCOLHA SEU
  PINGENTE E MODELO E DECIDA ENTRE O CORDÃO DE CAMURÇA OU COURINHO."
- "DETALHES DO PEDIDO: APÓS REALIZAR O PEDIDO, HÁ UM PRAZO MÍNIMO DE 3 DIAS
  ÚTEIS PARA A CONFECÇÃO E ENTREGA DA PEÇA."
- "PONTOS DE RETIRADA: UNIMA - CRUZ DAS ALMAS · PONTA VERDE"
- "ENTREGAS POR UBER FLASH E CORREIOS" (no MVP o site mantém Correios como
  "em breve" — ADR-034/VALIDACAO-REGRAS; anuncie só Uber Flash + retirada)
- "PAGAMENTO: PIX · DÉBITO · CRÉDITO"
- "NOSSO CATÁLOGO ESTÁ EM CONSTANTE RENOVAÇÃO, COM PEÇAS NOVAS SENDO ADICIONADAS!!"
- "PINGENTES DISPONÍVEIS PARA PERSONALIZAÇÃO DO ZERO"
- Categorias/materiais nas páginas de produto: Courinho, Courinho Dourado,
  Camurça, Fio Torcido, Corrente. Preços: R$ 18 a R$ 50 (o site já lê do banco).

## 2. Tokens refinados (o que o site usa)

### 2.1 Cores

| Token | Hex | Origem | Uso |
| --- | --- | --- | --- |
| `vinho` | `#772E3F` | PDF (base) | ação primária, campos hero, títulos de destaque |
| `vinho-profundo` | `#5A1E2D` | derivado do vinho | hover de botões escuros sobre vinho |
| `tinta` | `#2A1118` | derivado | texto de leitura em fundo claro, superfícies escuras |
| `tinta-profunda` | `#1E0D13` | derivado | rodapé, marquee |
| `creme` | `#E8DEDC` | PDF | fundo das seções claras, texto sobre vinho/escuro |
| `creme-claro` | `#F4EEEC` | derivado | faixas/cartões auxiliares |
| `branco-quente` | `#FBF8F7` | derivado | cartões de produto |
| `malva` | `#B98E98` | PDF | ornamento, texto grande/muted sobre tinta; **não** como texto pequeno sobre vinho (3,29:1) |
| `rosé` | `#CB9398` | PDF | detalhe decorativo (bolinhas, linhas) |
| `creme-ouro` | `#DBD287` | PDF (Maré) | acento de destaque sobre vinho/tinta/azul-noite; CTA final |
| `dourado` | `#E6A82E` | PDF (Maré) | ornamento pontual (estrela, brilho) |
| `azul-maré` | `#6989D3` | PDF (Maré) | script/detalhe da Cápsula Maré; **não** para texto pequeno sobre azul-noite (3,71:1) |
| `azul-noite` | `#243156` | derivado do azul-maré | fundo da seção Cápsula Maré |
| `azul-noite-2` | `#1B2647` | derivado | cartões da Cápsula Maré |
| `texto-suave` | `#6B4E56` | derivado | texto secundário sobre creme (contraste alto; recalcular se o token mudar) |

**Pares aprovados (WCAG AA, medidos):**

| Texto / fundo | Razão |
| --- | --- |
| creme `#E8DEDC` / vinho `#772E3F` | 7,08:1 |
| creme-ouro `#DBD287` / vinho `#772E3F` | 6,04:1 |
| creme / tinta `#2A1118` | 13,35:1 |
| vinho / creme `#E8DEDC` | 7,08:1 |
| tinta / creme | 13,35:1 |
| tinta / creme-ouro | 11,39:1 |
| creme / azul-noite `#243156` | 9,65:1 |
| creme-ouro / azul-noite | 8,24:1 |
| tinta / azul-maré `#6989D3` | 5,13:1 |
| malva / tinta | 6,20:1 |
| creme-ouro / tinta | 11,39:1 |

**Reprovados para texto (não usar):** `#CB9398`/creme (1,95), `#A47963`/creme
(2,90), `#6989D3`/creme (2,60), `#6989D3`/vinho (2,72), `#B98E98`/creme
(abaixo de 4,5:1 — recalcule antes de usar), creme/`#6989D3` (2,60). No PDF
eles só funcionavam em tamanho gigante; no site trocamos por `vinho`, `tinta`
ou `creme`/`creme-ouro` conforme o fundo.

### 2.2 Tipografia

| Papel | Fonte (Google Fonts) | Equivale no PDF | Pesos | Uso |
| --- | --- | --- | --- | --- |
| Serifa display | **Playfair Display** | TanHarmony | 600–900 (+ itálico 600/700) | wordmark "BLOOME" (footer), títulos da Cápsula Maré, palavra de ênfase |
| Script | **Playball** | MoonTime | 400 | assinatura "Bloome" no header, linhas "Catálogo", "Acessórios artesanais", "Cápsula" |
| Sans geométrica | **Poppins** | CerebriSans | 500–800 | manchetes (h1/h2), nomes de produto, botões, nav |
| Texto | **Lato** | Lato (já era do site) | 400/700 | parágrafos, preços, legendas |

Regras: um `h1` por página; títulos grandes com `letter-spacing` negativo
(-0,03 a -0,045em) e `line-height` 0,94–1,02; nada de caixa-alta com
tracking largo como "eyebrow" (era o clichê da preview anterior) — o papel de
eyebrow é do **script** e de pequenos rótulos em Lato bold.

### 2.3 Logo, ornamento e marca

- **Header:** script `Bloome` (Playball) + estrela ✦ (SVG inline, `stroke` 1,4).
- **Footer:** `BLOOME` em Playfair Display 800, caixa-alta, com ✦ em creme-ouro.
- **Estrela ✦:** SVG de 4 pontas vazada; nunca é botão/ícone funcional.
- **Selo "B":** quadrado com Playfair Display 800 para micro-marca (banner).
- **Fotos:** sempre `width`/`height` explícitos (evita CLS), `alt=""` quando o
  nome da peça está no texto do link; `loading="lazy"` exceto hero.

### 2.4 Voz

PT-BR, jovem, direto, artesanal ("Monte como preferir", "do seu jeito",
"feito à mão"). Fatos de preço/estoque/status vêm do banco (`dados.py`), nunca
inventar. Pode citar personalização, prazo mínimo de 3 dias úteis, retirada
UNIMA/Ponta Verde, Uber Flash e formas de pagamento (Pix, débito, crédito).

## 3. Movimento (bar: skills do Emil Kowalski em `.agents/skills/`)

- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` entradas/saídas;
  `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` movimento em tela;
  `ease` para hover/cor; `linear` só em loop contínuo (marquee).
- Durações: feedback de botão 100–160ms; hover 150–200ms; entradas de UI ≤ 300ms;
  marketing/explicativo pode passar (animação do hero é narrativa, pausável).
- Só `transform`, `opacity` e `clip-path`. Nunca `transition: all`, nunca
  `ease-in` em UI (exceção documentada: queda por gravidade do hero), nunca
  `scale(0)` como entrada.
- `@media (hover: hover) and (pointer: fine)` em todo `:hover`.
- `prefers-reduced-motion: reduce` obrigatório: o estado final/significativo
  fica visível sem movimento; loops param; botão de pausa some se não há o que pausar.
- Controle de pausa em animação decorativa longa (botão 44×44 com
  `aria-pressed` e rótulo dinâmico).

## 4. Acessibilidade (não negociável)

WCAG 2.1 AA (ADR-006): `lang="pt-BR"`, landmarks semânticos, hierarquia de
títulos, foco visível ≥ 3:1 contra a superfície de cada seção (`outline` 3px,
offset 3px), alvos de toque ≥ 44px, `aria-hidden="true"` em visuais
decorativos, textos ≥ 4,5:1 (≥ 3:1 para texto grande), animações com controle
de pausa e respeito a `prefers-reduced-motion`, `aria-live` para filtros (Vitrine).
Testes humanos que a IA não substitui: leitor de tela, zoom 200%, daltonismo.
