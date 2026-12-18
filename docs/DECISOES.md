# DECISOES.md — Registro de Decisões de Arquitetura (ADR)

> **O que é:** a ata técnica do projeto. Cada decisão sobre banco, autenticação,
> estrutura ou processo vira uma entrada numerada — uma **ADR** (*Architecture
> Decision Record*, ou "registro de decisão de arquitetura").
>
> **Quem escreve:** a IA no papel de Mentor, com data, autor e motivo técnico.
> O time revisa, contesta e pede ajustes.
>
> **Regra de ouro (append-only):** este arquivo só cresce. Nenhuma decisão é
> apagada ou reescrita. Se a decisão mudar, crie uma **nova** ADR e marque a
> antiga como `Substituída por ADR-00X`. É como o histórico do git: o passado
> permanece registrado.

---

## Índice

| ID | Data | Tema | Status | Resumo |
|----|------|------|--------|--------|
| ADR-001 | 2026-11-06 | Stack | Aceita | Flask + Jinja, sem etapa de build |
| ADR-002 | 2026-11-06 | Banco | Aceita | Supabase é o único banco (dev e produção) |
| ADR-003 | 2026-11-06 | Migração | Aceita | Trocar aos poucos, com fallback |
| ADR-004 | 2026-11-06 | Auth | Aceita | Catálogo livre + painel com bcrypt e sessão |
| ADR-005 | 2026-11-06 | Segurança | Aceita | `.env` + `.gitignore`; `.env.example` versionado |
| ADR-006 | 2026-11-06 | Acessibilidade | Aceita | WCAG 2.1 AA é requisito não negociável |
| ADR-007 | 2026-11-07 | Git | Aceita | Sem `Co-Authored-By` de IA nos commits |
| ADR-008 | 2026-11-09 | Processo | Aceita | Ordem: fundação → banco → auth → front → pagamentos |
| ADR-009 | 2026-11-09 | Banco | Aceita | psycopg 3 + SQL puro (sem ORM) |
| ADR-010 | 2026-11-10 | Escopo | Aceita | Fora do escopo: sistema de gestão com IA e Text-to-SQL |
| ADR-011 | 2026-11-11 | Banco | Aceita | Variações, baixa no pagamento e visibilidade do produto |
| ADR-012 | 2026-11-12 | Banco | Aceita | Edge cases do schema: pingente, esgotado derivado, frete, idempotência e LGPD |
| ADR-013 | 2026-11-12 | Banco | Aceita | Endurecimento após auditoria: snapshot da baixa, total por trigger e DELETE bloqueado |
| ADR-014 | 2026-11-12 | Banco | Aceita | DDL aplicado por `db/aplicar.py` (psycopg, conexão direta), sem DROP |
| ADR-015 | 2026-11-24 | Stack | Aceita | Flask confirmado; teste Django cancelado |
| ADR-016 | 2026-11-24 | Banco | Aceita | Fotos reais do PDF e descrições em `db/06_dados_reais.sql` |
| ADR-017 | 2026-11-24 | Banco | Aceita (temporária) | Insumos e receitas FICTÍCIOS para teste, com reversão documentada |
| ADR-018 | 2026-11-25 | Auth | Aceita | Cadastro de cliente: validação no servidor + `flash` + POST-Redirect-GET |
| ADR-019 | 2026-11-25 | Auth | Aceita | Senha com bcrypt, `INSERT` em `clientes` e sessão assinada |
| ADR-020 | 2026-11-25 | Processo | Aceita | Economia de contexto por hábito; sem RTK/hook |
| ADR-021 | 2026-11-25 | Processo | Aceita | Fim do "pare e espere meu ok" em instruções |
| ADR-022 | 2026-11-25 | Auth | Aceita | Login, logout e `/painel` protegido por decorador; cookie HttpOnly/SameSite |
| ADR-023 | 2026-11-25 | Processo | Aceita | Fim do Método da Lacuna: IA escreve o código e explica linha a linha |
| ADR-024 | 2026-11-26 | Estrutura | Substituída por ADR-026 | Modo demonstração (mock) e camada `dados.py`; sem `.env` o app roda |
| ADR-025 | 2026-11-26 | Estrutura | Substituída por ADR-033 | Modal de produto vira parcial compartilhada + JS em `static/js/`; favoritos mock data-driven (3 primeiros do catálogo) |
| ADR-026 | 2026-11-26 | Estrutura | Aceita | Sem mock: toda consulta vai ao Supabase; `catalogo.py` removido |
| ADR-027 | 2026-11-26 | Estrutura | Aceita | Carrinho na sessão guarda só variação + quantidade; preço nunca vai ao cookie |
| ADR-028 | 2026-11-27 | Estrutura | Aceita (pagamento revisto na ADR-029) | Checkout do MVP: login no clique, Correios "em breve", pedido em transação |
| ADR-029 | 2026-11-27 | Estrutura | Aceita | Pagamento simulado no checkout: pedido nasce pago e "em preparação" |
| ADR-030 | 2026-11-27 | Estrutura | Aceita | Home com os dois catálogos do PDF (Bloome e Cápsula Maré) e fotos reais |
| ADR-031 | 2026-11-27 | Estrutura | Substituída por ADR-034 | `/produtos` agrupada por catálogo; agrupamento por tipo fica pronto para voltar |
| ADR-032 | 2026-11-27 | Banco | Aceita | Favoritos persistentes: tabela `bloome.favoritos`, login obrigatório e seção no painel |
| ADR-030 | 2026-11-27 | Estrutura | Aceita | URL do produto vira slug do nome (`/produtos/colar-inicial`); ID numérico sai |
| ADR-033 | 2026-11-27 | Estrutura | Aceita | Modal de produto aposentado; o card leva à página `/produtos/<slug>` (substitui ADR-025) |
| ADR-034 | 2026-11-27 | Estrutura | Aceita | Catálogo completo só na home; `/produtos` vira 301 para `/#catalogo-bloome` (substitui ADR-031) |
| ADR-035 | 2026-12-15 | Infra | Aceita | Produção free: Render `bloome-catalogo` + Supabase com keep-alive externo; Neon descartado por ora |
| ADR-039 | 2026-12-16 | Front/Visual | Em progresso (protótipos) | 3 direções interativas de home em `preview-visual-conversao`, atrás do picker em `/prototipos`; design system derivado do PDF (WIP: Fluxo pronta; Cinema e Vitrine pendentes) |
| ADR-040 | 2026-12-16 | Front/Visual | Proposta (3 direções prontas; aguardando escolha do dono) | Complementa a ADR-039: Cinema e Vitrine implementadas e as 3 direções verificadas; nada promovido |
| ADR-041 | 2026-12-16 | Front/Visual | Proposta (camada de movimento nas 3; aguardando escolha do dono) | Complementa a ADR-040: barra de progresso, reveals/parallax scroll-driven, entradas e microinterações nas 3 variantes; nada promovido |
| ADR-042 | 2026-12-16 | Front/Visual | Proposta (coreografia com sentido nas 3; aguardando escolha do dono) | Substitui o hero de etiquetas da Fluxo por vitrine em atos com peças reais; Cinema com transição de cena, títulos em máscara, cascata e destaque em camadas; Vitrine com wipe/pan, texto em máscara, barra de tempo, filtros com FLIP e parallax de ponteiro; nada promovido |
| ADR-043 | 2026-12-16 | Front/Visual | Aceita para a branch de preview (sem merge na main) | Home principal `/` vira comparador com picker “Atual · Fluxo · Cinema · Vitrine” (Atual = home de produção em iframe via `/home-atual`); `/prototipos` mantém o modo teste abrindo em Fluxo; URLs `?v=0..3`; commit na `preview-visual-conversao` para servidor Render separado |
| ADR-044 | 2026-12-16 | Front/Visual | Proposta (rodada UAU na branch de preview; aguardando escolha do dono) | Hero foto-forward e interativo nas 3 (Fluxo em 2 colunas com look dominante; Cinema com foto em tela cheia e título sobreposto + filme 200vh; Vitrine com destaque 480px, foto antes dos CTAs no mobile e tilt/brilho de ponteiro), parallax de ponteiro em camadas, scroll mais curto e seções compactas |
| ADR-045 | 2026-12-18 | Processo | Aceita | Adoção de SDD com GitHub Spec Kit 1.5.1 (integração `opencode`, scripts Python) na branch de preview; constituição espelha o `AGENTS.md`; `opencode.jsonc` na pasta pai carrega `AGENTS.md` + constituição; comandos `/speckit.*` disponíveis no workspace pai |
| ADR-046 | 2026-12-18 | Processo | Aceita | Formato fixo nas respostas da IA: Guia SDD no topo (✅/▶️/⬜) e sugestão do próximo passo com o porquê no fim; guia passo a passo simplificado na constituição (versão 1.1.0) |
| ADR-047 | 2026-12-18 | Processo | Aceita | Skills do `bloome-visual-conversao/.agents/skills` carregadas no workspace pai via `"skills"` no `opencode.jsonc`; OpenCode só descobre skills na pasta atual e acima, não em subpastas |
| ADR-048 | 2026-12-18 | Processo | Aceita | Subagente `auditor-wcag` (que só existia em `.claude/agents/`, formato Claude Code) portado para `.opencode/agents/auditor-wcag.md` na pasta pai, em formato OpenCode, somente leitura |
| ADR-049 | 2026-12-18 | Processo | Aceita | Skills externas instaladas na pasta pai via `npx skills` em `.agents/skills/`: 11 skills (Frontend Design, Agent Browser, Web Design Guidelines, HyperFrames + 7 do pacote); `style-sampling` descartada por não trazer `SKILL.md` (skill paga/Pro); `mattpocock/skills` pendente de escolha |
| ADR-050 | 2026-12-18 | Processo | Aceita | Do `mattpocock/skills`, instaladas só `grill-me` e sua dependência `grilling` (12+2 skills no total); as outras 37 continuam fora |

> **Como ler:** as entradas estão em ordem cronológica. As mais recentes ficam
> no fim. Use o índice acima para navegar.

---

## ADR-001 — Stack web: Flask + Jinja, sem build

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o catálogo nasceu como HTML/CSS estático e precisava de rotas,
  templates reutilizáveis e, depois, banco de dados.
- **Decisão:** usar **Python + Flask 3.x** com **templates Jinja**; sem framework
  JavaScript e sem etapa de build (o que roda no navegador é HTML/CSS/JS puro).
- **Motivo técnico:** stack que o time já domina; menos peças móveis, deploy
  simples e foco no aprendizado de arquitetura web.
- **Alternativas consideradas:**
  - HTML estático — não atende banco/auth no futuro.
  - Django — estrutura demais para o escopo atual.
  - Next.js/Node — muda o foco e adiciona etapa de build.
- **Consequências:**
  - Toda página nova herda de `base.html` e preenche `title`, `description` e
    `content`.
  - Nunca abrir `templates/*.html` direto no navegador: são Jinja.
  - A lógica de negócio fica no Python; o navegador só apresenta.
- **Arquivos:** `app.py`, `templates/`, `requirements.txt`

---

## ADR-002 — Banco: Supabase (Postgres na nuvem), sem Postgres local

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** os dados estão em memória (`PRODUTOS`, em `catalogo.py`).
  Precisamos de banco real sem criar diferença entre desenvolvimento e produção.
- **Decisão:** usar **Supabase (Postgres na nuvem)** como único banco, em
  desenvolvimento e produção. **Não** haverá PostgreSQL local.
- **Motivo técnico:** elimina o risco de "na minha máquina funciona" e a migração
  surpresa no fim; o free tier atende o projeto; o pooler é obrigatório em
  funções serverless (Vercel).
- **Alternativas consideradas:**
  - Postgres local — dois ambientes diferentes, mais risco.
  - SQLite — simples, mas não é o alvo de produção.
- **Consequências:**
  - `DATABASE_URL` no `.env`, nunca no código.
  - Porta **6543** = pooler (produção/serverless); **5432** = conexão direta
    (DBeaver/psql).
  - Ainda falta instalar o driver (`psycopg` ou SQLAlchemy) — decisão futura.
- **Arquivos:** `.env` (não versionado), `requirements.txt` (futuro)

---

## ADR-003 — Refatoração estranguladora

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o catálogo atual funciona com dados em memória. Substituir tudo
  de uma vez quebraria o site e dificultaria achar a causa.
- **Decisão:** migrar para o banco **aos poucos** (*strangler pattern*): o código
  antigo continua funcionando como **fallback** até a nova versão estar validada.
- **Motivo técnico:** cada passo é pequeno, testável e reversível; o site nunca
  fica fora do ar.
- **Alternativas consideradas:**
  - Big bang (trocar tudo de uma vez) — risco alto e difícil de depurar.
- **Consequências:**
  - Os 6 produtos de `catalogo.py` viram **seed** de migração.
  - `/produtos` passa a ler do banco mantendo `PRODUTOS` como fallback.
  - Remover o código antigo só depois de validar o novo.
- **Arquivos:** `catalogo.py`, `app.py`

---

## ADR-004 — Autenticação: painel do vendedor

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o visitante deve navegar livremente; o vendedor precisa de uma
  área protegida.
- **Decisão:** catálogo público + **painel do vendedor** protegido por **senha
  com hash bcrypt** e **sessão**. Login de clientes fica para o futuro, sem
  apagar o código legado.
- **Motivo técnico:** resolve o caso real agora com a menor superfície de ataque;
  bcrypt não guarda senha em texto puro; a sessão evita reautenticar a cada
  clique.
- **Alternativas consideradas:**
  - Login de clientes já — aumenta o escopo sem necessidade imediata.
  - OAuth/social login — complexidade desnecessária neste momento.
- **Consequências:**
  - `bcrypt` entra no `requirements.txt` (ainda não está).
  - `SECRET_KEY` passa a ser obrigatória.
  - Rotas do painel exigem guarda de sessão (sem sessão → redirecionar).
- **Arquivos:** `app.py`, `requirements.txt`, `templates/painel.html`

---

## ADR-005 — Segredos e configuração

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** `SECRET_KEY` e `DATABASE_URL` são segredos; se vazarem, qualquer
  pessoa assume sessões ou acessa o banco.
- **Decisão:** centralizar tudo em `.env`; manter `.env` no `.gitignore`;
  versionar um `.env.example` **sem valores reais**.
- **Motivo técnico:** segurança e facilidade de onboarding (o próximo dev sabe
  quais variáveis existem sem receber os segredos).
- **Alternativas consideradas:**
  - Hardcode no código — inaceitável.
  - Só variáveis na máquina — difícil de reproduzir e documentar.
- **Consequências:**
  - Adicionar `python-dotenv` (ou equivalente) para carregar o `.env`.
  - Criar `.env.example`; o `.gitignore` já está preparado para ele.
  - Nunca commitar `.env`.
- **Arquivos:** `.gitignore`, `.env.example` (a criar)

---

## ADR-006 — Acessibilidade WCAG 2.1 AA

- **Data:** 2026-11-06 *(registro retroativo em 2026-11-07)*
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o projeto tem foco declarado em acessibilidade e o `styles.css`
  tem ~1.575 linhas com decisões validadas. Regressões são caras.
- **Decisão:** **WCAG 2.1 AA é requisito não negociável**; não reescrever o
  `styles.css` inteiro sem combinar.
- **Motivo técnico:** inclusão real (não só discurso) e diferencial de portfólio;
  corrigir acessibilidade depois custa muito mais.
- **Alternativas consideradas:**
  - Tratar acessibilidade só no fim — retrabalho e risco de quebrar o CSS.
- **Consequências:**
  - Checklist: `lang="pt-BR"`, um `h1` por página, `alt` descritivo,
    `:focus-visible` visível, contraste ≥ 4,5:1, `aria-current="page"`,
    HTML semântico e padrão `<dialog>`.
  - Auditoria antes de cada entrega.
  - Skill de auditoria será criada (próximo passo).
- **Arquivos:** `templates/`, `static/css/styles.css`

---

## ADR-007 — Commits sem atribuição de IA

- **Data:** 2026-11-07
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** um commit gerado com `Co-Authored-By: Claude Code
  <noreply@anthropic.com>` fez a conta **claude** aparecer no painel de
  *Contributors* do GitHub, mesmo sem autoria real. O GitHub credita o e-mail
  `noreply@anthropic.com` àquela conta.
- **Decisão:** **não incluir** `Co-Authored-By` (nem qualquer e-mail
  `@anthropic.com`) nas mensagens de commit. Autor e committer são sempre
  pessoas do time.
- **Motivo técnico:** o painel de contribuidores é calculado por e-mail de
  autor/coautor; atribuição indevida polui o histórico e o portfólio.
- **Alternativas consideradas:**
  - Deixar como está — polui o portfólio.
  - Corrigir só depois — exige reescrever histórico e force-push (custoso).
- **Consequências:**
  - Regra registrada em `AGENTS.md` (vale para todas as sessões).
  - Se um commit escapar, corrigir com `git commit --amend` ou rebase **antes**
    do push.
  - Histórico já corrigido: `4761c462` → `7ff1063` no `main`.
- **Arquivos:** `AGENTS.md`

---

## ADR-008 — Ordem de implementação do MVP

- **Data:** 2026-11-09
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o time listou várias frentes ao mesmo tempo (banco, front,
  login, pagamentos) e perguntou por onde começar. A auditoria mostrou que as
  rotas e os links entre as páginas já funcionam (9 rotas, test client 200/404)
  e que a fundação de configuração ainda não existia.
- **Decisão:** seguir a ordem do briefing: fundação de configuração → banco →
  rotas lendo do banco → login do painel → front/JS → pagamentos → deploy. A
  API de pagamentos fica para o fim e exige ADR própria.
- **Motivo técnico:** o banco depende da `DATABASE_URL`, que vive no `.env`;
  começar pelo banco sem a fundação bloqueia o passo seguinte. Polir o front
  antes da migração de dados gera retrabalho.
- **Alternativas consideradas:**
  - Começar pelo banco — bloqueado pela ausência do `.env`.
  - Começar pelo front — retrabalho quando os dados passarem a vir do banco.
  - Fazer login e pagamentos agora — amplia o escopo sem o catálogo no banco.
- **Consequências:**
  - Passos 1–2 concluídos (git, `DECISOES.md`, `.env`, `.env.example`,
    `python-dotenv`, `app.secret_key`).
  - A escolha do driver (psycopg vs SQLAlchemy), prevista na ADR-002, torna-se
    a próxima decisão.
  - Pagamentos exige provedor, sandbox e webhook — decisão futura.
- **Arquivos:** `app.py`, `requirements.txt`, `.env.example`,
  `CONTEXTO-BLOOME-PARA-IA.md`

---

## ADR-009 — Acesso ao banco: psycopg 3 com SQL puro

- **Data:** 2026-11-09
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** a ADR-002 fixou o Supabase como único Postgres, mas deixou em
  aberto como o Python conversaria com ele (`psycopg` ou SQLAlchemy). O time
  escolheu SQL puro para aprender o que acontece por baixo.
- **Decisão:** usar **psycopg 3** (`psycopg[binary]`) com **SQL escrito à mão**
  e parâmetros (`%s`). Sem ORM.
- **Motivo técnico:** o SQL fica visível e auditável; consultas parametrizadas
  bloqueiam injeção de SQL; o pacote binário evita compilador no Windows.
- **Alternativas consideradas:**
  - SQLAlchemy ORM — esconde o SQL e adiciona uma camada de aprendizado.
  - `supabase-py`/PostgREST — outro modelo de acesso (HTTP), não usa
    `DATABASE_URL`; destoa da ADR-002.
- **Consequências:**
  - `psycopg[binary]` entra no `requirements.txt`.
  - Consultas usam `%s` como placeholder — **nunca** interpolação de string.
  - Conexão e cursor geridos manualmente (ou com helper próprio em `db.py`).
  - `DATABASE_URL` no `.env`; porta 5432 (direta) no local e 6543 (pooler)
    na Vercel.
- **Arquivos:** `requirements.txt`, `.env` (não versionado), `.env.example`,
  futuro `db.py`

---

## ADR-010 — Fora do escopo: sistema de gestão com IA e Text-to-SQL

- **Data:** 2026-11-10
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o escopo do produto descrevia a Bloome como catálogo **+ sistema
  de gestão com IA e Text-to-SQL** (briefing, Parte 4). O time decidiu cortar
  essa parte.
- **Decisão:** a Bloome fica sendo **catálogo + painel do vendedor**. Sistema de
  gestão com IA e Text-to-SQL **não faz parte do escopo**.
- **Motivo:** o sistema de gestão com IA e Text-to-SQL **não faz parte deste
  projeto**. A Bloome é um catálogo com painel do vendedor; IA e Text-to-SQL
  pertencem a outro escopo. Não houve motivo técnico ligado ao código existente.
- **Alternativas consideradas:**
  - Manter no MVP — fugiria do escopo deste projeto.
  - Construir depois — também não é escopo deste projeto.
- **Consequências:**
  - `CONTEXTO-BLOOME-PARA-IA.md` Parte 4 atualizada; a Parte 7 passa de **11
    para 10 passos** (o antigo passo 10 saiu).
  - A **ADR-009 continua válida sem mudança**: psycopg 3 + SQL puro segue como
    escolha de acesso ao banco (SQL visível e consultas parametrizadas).
  - Se a IA voltar ao escopo, exige **nova ADR** — esta não é reescrita.
- **Arquivos:** `CONTEXTO-BLOOME-PARA-IA.md`, `DECISOES.md`

---

## ADR-011 — Banco do e-commerce: variações, baixa no pagamento e visibilidade do produto

- **Data:** 2026-11-11
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o catálogo ainda lê 6 produtos de `catalogo.py`/templates; o banco
  do gestão resolve receita e estoque por insumo, mas não tem variações de cor,
  clientes, status de pedido, pagamento/entrega nem idempotência. O Supabase está
  **sem dados** (confirmado em 2026-11-11), então o schema nasce com `CREATE`,
  não `ALTER`.
- **Decisão:**
  1. Reaproveitar a lógica de receita/estoque do gestão e criar `variacoes` (cor)
     e `composicao_variacoes` (receita por variação). `itens_pedidos` passa a
     apontar para `id_variacao`.
  2. Os itens são gravados no checkout, mas o estoque só é baixado em
     `confirmar_pagamento` (mudança para `pago`), de forma agregada e idempotente.
     Estoque insuficiente no webhook vira `pago_sem_estoque`, sem baixa.
  3. `pedidos` ganha `codigo` público, `status` (incluindo `pronto_para_retirada`),
     cliente, entrega, endereço (snapshot), `frete_valor`/`frete_pago_por`,
     rastreio e `estoque_baixado`. Cancelar antes de produzir devolve uma vez.
  4. Contas separadas: `usuarios` (admin) e `clientes` (comprador), com
     `recuperacao_senha` (token com hash, 1h). Pagamento via `eventos_pagamento`
     com `UNIQUE(gateway, evento_id)`.
  5. Visibilidade: o produto só sai da loja por ação da admin
     (`status = 'removido'`, sem `DELETE` físico). Sem o pingente
     cadastrado/disponível, aparece como `volta_em_breve`, com CTA de WhatsApp.
     A regra antiga “todas as cores esgotadas → some” fica substituída; cor
     esgotada continua cinza/desabilitada.
  6. Produto sem receita não pode ser vendido.
- **Motivo técnico:** o pedido precisa lembrar a cor antes de pagar; baixar no
  INSERT do item (como no gestão) desconta antes do pagamento. A baixa agregada
  evita depender da ordem dos itens e fecha a corrida entre dois pedidos.
  `removido` preserva o histórico de pedidos que referenciam o produto. A unique
  do evento de pagamento e a checagem de status tornam o webhook idempotente.
- **Alternativas consideradas:**
  - Manter a baixa no INSERT do item — desconta antes do pagamento e quebra a
    regra.
  - “Itens só após o pagamento” com tabela de carrinho pendente — mais tabela e
    mais limpeza; não resolve nada que o status não resolva.
  - `ALTER` no Supabase — desnecessário: o banco está vazio.
  - `DELETE` físico do produto — quebra o histórico/FK dos pedidos; `removido`
    é mais seguro.
- **Consequências:**
  - O CLI do gestão quebra ao gravar `id_acessorios` em `itens_pedidos`; precisa
    ser adaptado para `id_variacao` ou virar legado do `/adm`.
  - O seed fica bloqueado até existir a lista real de modelos, cores e receitas;
    o schema não.
  - `VALIDACAO-REGRAS.md` §1/§8 precisa ser ajustado para a nova visibilidade
    (produto só some por `removido`; sem pingente → `volta_em_breve`).
  - Sem `psycopg`/`psql`, o DDL será rodado no SQL Editor do Supabase até o
    driver ser instalado.
- **Arquivos:** `docs/PLANO-BANCO-BLOOME.md`, `docs/DECISOES.md`, futuros
  `db/schema.sql`, `db/functions.sql`, `db/seed.sql`

---

## ADR-012 — Edge cases do schema: pingente, esgotado derivado, frete, idempotência e LGPD

- **Data:** 2026-11-12
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** a ADR-011 fechou as entidades principais, mas deixou decisões
  abertas que mudam o schema: como detectar "sem pingente" (`PLANO-BANCO-BLOOME.md:39`),
  se "esgotado" é manual ou derivado, o que fazer com frete indefinido, como
  impedir checkout duplicado, quais transições de status são válidas e como
  atender LGPD sem apagar histórico. O Supabase segue vazio; nada foi executado.
- **Decisão:**
  1. **Variação:** MVP só com a dimensão **cor**; `UNIQUE(id_acessorios, cor)`.
     Evolução futura acrescenta `tamanho` e nova unique, sem reescrever pedidos.
  2. **Sem pingente:** `acessorios.pingente_insumo_id` (FK nullável, `RESTRICT`)
     identifica o pingente do modelo. O produto vira `volta_em_breve` quando o
     pingente não está cadastrado ou está com `quantidade_estoque <= 0`, mesmo
     que existam cores de cordão.
  3. **Sem cor de cordão:** o produto também vira `volta_em_breve` quando
     nenhuma variação tem receita completa e saldo para 1 unidade. Cores
     individuais sem saldo continuam visíveis, cinza e desabilitadas.
  4. **Cor esgotada é derivada:** a view calcula a disponibilidade a partir da
     receita e do saldo. A coluna `variacoes.status` permanece apenas como
     bloqueio manual; a disponibilidade exibida nunca diverge do estoque.
  5. **Frete:** `frete_valor NULL` significa "a calcular/combinar";
     `valor_total = subtotal + COALESCE(frete_valor, 0)`, nunca nulo. No MVP o
     gateway cobra o subtotal; o frete é acertado à parte e preenchido depois
     não dispara nova cobrança.
  6. **Idempotência de checkout:** `pedidos.idempotencia uuid UNIQUE`, gerado
     no formulário, com `INSERT ... ON CONFLICT DO NOTHING` e leitura do
     pedido existente.
  7. **Transições de status:** matriz fixa em trigger. Cancelamento permitido
     só até `pago`/`pago_sem_estoque`; a partir de `em_producao`, proibido.
  8. **Reembolso manual:** campos `motivo_cancelamento`, `reembolsado_em` e
     `reembolso_valor`; nenhuma chamada automática ao gateway.
  9. **LGPD:** sem `DELETE` de cliente; `anonimizado_em` + função de
     anonimização, com unique de e-mail parcial (`WHERE anonimizado_em IS NULL`).
  10. **Tipos e schema:** dinheiro `NUMERIC(10,2)`, insumo `NUMERIC(12,3)`,
      datas `TIMESTAMPTZ`; schema dedicado `bloome` (não `public`), evitando
      exposição acidental via PostgREST.
  11. **Normalização:** e-mail e nomes em `lower(btrim())`; admin único via
      `UNIQUE(singleton)`; código público por sequence (`#BLO-0001`).
- **Motivo técnico:** cada regra vira garantia verificável no banco (CHECK,
  UNIQUE, FK, trigger ou função), não apenas validação no app. O pingente
  explícito evita heurística frágil na receita. "Esgotado" derivado impede
  divergência entre status e saldo. A idempotência de checkout cobre duplo
  clique, que a unique do evento de pagamento não cobre. A anonimização
  preserva o histórico de pedidos exigido pela FK.
- **Alternativas consideradas:**
  - Derivar "sem pingente" por `insumos.categoria = 'pingente'` — menos
    explícito e dependente de padronização de categoria.
  - Marcar "esgotado" manualmente — simples, mas diverge do estoque real.
  - `frete_valor` obrigatório no checkout — trava o pedido enquanto o frete não
    é calculado, e o cálculo automático está fora do MVP.
  - `DELETE` de cliente — quebra o histórico de pedidos; anonimização é mais
    segura.
  - Tabela de carrinho pendente para idempotência — mais tabela e limpeza sem
    resolver o que a chave de idempotência resolve.
- **Consequências:**
  - O seed continua bloqueado até existirem pingente, cores e receitas reais.
  - `frete_valor` preenchido após o pagamento não gera nova cobrança no MVP.
  - O app precisa enviar `idempotencia`, normalizar e-mail/nome e usar
    `search_path=bloome`.
  - `VALIDACAO-REGRAS.md` §1/§3/§7/§8 foi ajustado nesta rodada.
  - O DDL segue no SQL Editor do Supabase até o `psycopg` ser instalado.
- **Arquivos:** `docs/PLANO-BANCO-BLOOME.md`, `docs/VALIDACAO-REGRAS.md`,
  futuros `db/schema.sql`, `db/functions.sql`, `db/views.sql`, `db/tests.sql`

---

## ADR-013 — Endurecimento do schema após auditoria: snapshot da baixa, total por trigger e DELETE bloqueado

- **Data:** 2026-11-12
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** após implementar `db/01_schema.sql` e `db/02_funcoes.sql`, uma
  auditoria comparou o schema com a matriz EC-01..EC-52 e encontrou pontos em
  que a regra dependia só do app ou podia divergir: `idempotencia` anulável,
  devolução usando a receita atual (que pode mudar após o pagamento), total
  violando o CHECK ao atualizar só o frete, pedido vazio virando `pago`,
  `DELETE` físico de produto/cliente e campos opcionais aceitando string vazia.
- **Decisão:**
  1. `pedidos.idempotencia` passa a `NOT NULL DEFAULT gen_random_uuid()`;
     todo checkout tem chave, mesmo quando o formulário não enviar.
  2. `pedidos.consumo_snapshot jsonb` grava exatamente o consumo baixado no
     pagamento. A devolução usa o snapshot; pedidos antigos sem snapshot caem
     na receita atual.
  3. `valor_total` é mantido por trigger `BEFORE INSERT OR UPDATE OF
     subtotal, frete_valor`; atualizar só o frete não viola o CHECK.
  4. `confirmar_pagamento` recusa pedido sem itens (`pedido_sem_itens`).
  5. `DELETE` físico é bloqueado por trigger em `acessorios` e `clientes`;
     produto sai por `removido`, cliente por anonimização.
  6. Checks adicionais: campos de endereço/rastreio/motivo não vazios;
     `cancelado` exige motivo; `reembolsado_em` e `reembolso_valor` andam
     juntos; retirada não cobra frete; `ordem >= 0`; `expira_em > criado_em`;
     `gateway` minúsculo; `processado` exige assinatura válida.
  7. Índices novos: evento por pedido, receita por insumo, pingente, fila de
     produção (`status, criado_em`) e reset por cliente.
  8. O pingente do modelo precisa estar na receita de cada variação; senão a
     venda levanta `pingente_fora_da_receita` (o estoque do pingente nunca
     baixaria).
  9. `preco_unitario` e `custo_unitario` são calculados pelo trigger no INSERT
     (preço do modelo + custo da receita) e recalculados na troca de variação;
     com a mesma variação, o snapshot é imutável (`snapshot_imutavel`).
  10. Itens podem ser alterados em `pago_sem_estoque` para a troca de cor,
     já que nada foi baixado. A diferença de valor, se houver, é acertada
     manualmente no gateway.
- **Motivo técnico:** sem snapshot, editar a receita entre pagamento e
  cancelamento devolveria quantidade diferente da baixada. O total por trigger
  remove a dependência de o app lembrar de recalcular. Bloquear `DELETE`
  preserva histórico e LGPD. Os checks transformam combinações inválidas em
  erro de banco, não em dado inconsistente.
- **Alternativas consideradas:**
  - Tabela `movimentos_estoque` como razão de baixas/devoluções — mais
    auditável, porém mais escopo; o JSON resolve o MVP.
  - Deixar `idempotencia` anulável — o UNIQUE do Postgres aceita vários NULLs,
    então não protegeria checkout sem a chave.
  - Recalcular o total só no app — repete o problema do legado, que confiava
    `valor_total` ao cliente.
- **Consequências:**
  - O app deve enviar `gateway` em minúsculas e incluir o pingente na receita
    de todas as cores.
  - O app **não** envia preço/custo do item: o banco calcula no INSERT. Se
    enviar, o valor é ignorado.
  - Produto e cliente não podem mais ser apagados; usar `removido` e
    `anonimizar_cliente`.
  - O snapshot fica como histórico do pedido; a devolução não o apaga.
  - `db/02_funcoes.sql` implementa os efeitos; `db/01_schema.sql` já contém as
    colunas e constraints.
- **Arquivos:** `db/01_schema.sql`, `db/02_funcoes.sql`, `docs/DECISOES.md`

---

## ADR-014 — Aplicação do DDL por script psycopg (conexão direta, sem DROP)

- **Data:** 2026-11-12
- **Autor:** IA (Mentor), a pedido do time
- **Status:** Aceita
- **Contexto:** o banco nasce no Supabase e não há PostgreSQL local. Rodar os
  arquivos à mão no SQL Editor funciona, mas é fácil pular a ordem, esquecer os
  testes ou aplicar em cima de um schema já existente.
- **Decisão:** `db/aplicar.py` lê `DATABASE_URL` do `.env`, conecta em
  autocommit, roda o inventário e só aplica `01` → `02` → `03` → `99` → `04`
  com `--aplicar`. Aborta se o schema `bloome` já existir, nunca executa DROP,
  para no primeiro erro e mostra SQLSTATE/constraint.
- **Motivo técnico:** reduz erro humano e deixa o passo 8 repetível. A conexão
  direta (5432) evita as limitações de DDL do pooler (6543).
- **Alternativas consideradas:**
  - Só SQL Editor — simples, porém não repetível e sem conferência automática
    dos 28 testes.
  - Framework de migração (Alembic/Flyway) — descartado no MVP: a ADR-009 já
    fixou SQL puro; seria mais uma ferramenta sem ganho agora.
  - Rodar no pooler 6543 — descartado: DDL e estado de sessão não combinam com
    o pooler de transação.
- **Consequências:**
  - `requirements.txt` passa a incluir `psycopg[binary]` (também exigido pelo
    app, ADR-009).
  - O script não substitui a revisão: `99_tests.sql` continua sendo a prova de
    que as regras funcionam.
  - O admin continua manual (hash bcrypt gerado fora do SQL).
- **Arquivos:** `db/aplicar.py`, `requirements.txt`, `docs/DECISOES.md`

---

## Modelo para novas decisões (copie)

```markdown
## ADR-00X — Título curto e específico

- **Data:** AAAA-MM-DD
- **Autor:** nome (decisão) · nome (registro)
- **Status:** Proposta | Aceita | Substituída por ADR-00Y | Revogada
- **Contexto:** qual problema ou pergunta motivou a decisão
- **Decisão:** o que foi decidido, em 1–3 frases
- **Motivo técnico:** por quê (evidência, restrição ou trade-off)
- **Alternativas consideradas:**
  - alternativa — por que foi descartada
- **Consequências:** o que muda no código/processo; o que monitorar
- **Arquivos:** caminhos afetados
```

Depois de escrever a entrada, adicione uma linha no **Índice**.

---

## ADR-015 — Stack web: Flask confirmada (teste Django cancelado)

- **Data:** 2026-11-24
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o §0 do `VALIDACAO-REGRAS.md` previa um teste de 1 dia com
  Django na branch `experimento/django`. O teste não chegou a ser executado, e
  em 2026-11-24 o time decidiu seguir com o que já está funcionando.
- **Decisão:** manter **Flask + Jinja** como stack do projeto. O teste Django
  fica **cancelado** e deixa de ser pendência.
- **Motivo técnico:** o catálogo já conecta no Supabase, lê views e renderiza
  com Jinja; migrar agora custaria retrabalho sem ganho demonstrado.
- **Consequências:**
  - O §0 do `VALIDACAO-REGRAS.md` passa a registrar a decisão.
  - Decisões futuras assumem Flask (ADR-001).
- **Arquivos:** `docs/DECISOES.md`, `docs/VALIDACAO-REGRAS.md`

---

## ADR-016 — Dados reais do catálogo: fotos do PDF e descrições

- **Data:** 2026-11-24
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o seed (ADR-014) deixa `foto`, `descricao` e `insumos` vazios,
  e por isso todos os 16 produtos aparecem como "volta em breve". O PDF oficial
  (`docs/referencias/Catalogo-BLOOME.pdf`) tem as 16 fotos reais, mas **não tem
  descrições**.
- **Decisão:**
  - Fotos: extraídas do PDF (páginas 2, 3, 4 e 6), recortadas, redimensionadas
    para 900 px e salvas como JPEG otimizado em `static/imgs/` (MVP: foto local,
    conforme §7 do `VALIDACAO-REGRAS.md`).
  - Descrições: 6 vêm do `catalogo.py` (texto já aprovado); as outras 10 foram
    escritas a partir de dados reais do PDF (nome, material, categoria) e
    **aguardam revisão da dona**. Nenhum dado de estoque foi inventado.
  - Aplicação idempotente via `python db/aplicar.py --dados`, que executa
    `db/06_dados_reais.sql` (só UPDATE; pode rodar de novo).
- **Motivo técnico:** dado real e auditável, sem quebrar o seed; o `aplicar.py`
  aborta quando o schema já existe, então o novo flag separa DDL de DML.
- **Consequências:**
  - O catálogo passa a exibir foto e descrição reais.
  - O status continua `volta_em_breve` até existirem insumos + receita
    (`pingente_insumo_id` e `composicao_variacoes` ainda vazios).
  - As 6 imagens PNG antigas em `static/imgs/` ficaram sem referência e podem
    ser removidas quando o time confirmar.
- **Arquivos:** `db/06_dados_reais.sql`, `db/aplicar.py`, `static/imgs/*.jpg`,
  `docs/DECISOES.md`

---

## ADR-017 — Dados fictícios de estoque para teste (temporária)

- **Data:** 2026-11-24
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita, **temporária** — sai antes do lançamento
- **Contexto:** sem insumos e receitas, nada é vendável e todo o catálogo
  aparece como "volta em breve". O time pediu para testar o fluxo visual
  enquanto os dados reais não chegam.
- **Decisão:** criar 19 insumos fictícios (5 fios + 14 pingentes) com saldo 99,
  receita de fio + pingente em todas as 49 variações, e manter **3 modelos**
  como "em breve" para testar os dois estados:
  - 26 Cordão Amarração — sem pingente (o modelo não tem pingente);
  - 27 Chocker Fita Pura — sem pingente (o modelo não tem pingente);
  - 28 Cordão Gota — pingente com saldo 0.
  O detalhe do produto passa a mostrar um botão desabilitado **"Em breve"**
  (mesmo visual do "Comprar", estado `:disabled` já existente no CSS).
- **Motivo técnico:** exercitar o caminho real (views + regras D2/D3) em vez de
  mascarar a regra no template; preços e quantidades são fictícios.
- **Consequências:**
  - **Nenhum** desses números é dado real: não usar em relatório nem em venda.
  - Reversão documentada no rodapé de `db/07_placeholder_teste.sql`
    (`DELETE` receitas → `pingente_insumo_id = null` → `DELETE insumos`).
  - A regra D2 (sem pingente → "volta em breve") impede vender modelos sem
    pingente; decisão de produto pendente com a dona.
  - `python db/aplicar.py --teste` aplica dados reais + fictícios; `--dados`
    aplica só os reais.
- **Arquivos:** `db/07_placeholder_teste.sql`, `db/aplicar.py`,
  `templates/produto.html`, `docs/DECISOES.md`

---

## ADR-018 — Cadastro de cliente: validação no servidor, `flash` e POST-Redirect-GET

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o formulário "Criar conta" já chega ao servidor
  (`POST /conta/criar`), mas nada era validado. Atributos HTML (`required`,
  `minlength`) são só conveniência do navegador e podem ser burlados com o
  DevTools desligando-os ou com um `curl`.
- **Decisão:**
  1. Toda regra do formulário existe **também no servidor**, em
     `criar_conta()`: nome ≥ 2 caracteres, e-mail com `@` e um ponto depois
     dele, senha ≥ 8 caracteres, senha igual à confirmação.
  2. As regras são enfileiradas com uma bandeira booleana (`valido`) para
     exibir **todos** os erros de uma vez, não só o primeiro.
  3. Mensagens de erro vão por `flash()` com categoria `"erro"` e são lidas em
     `conta.html` com `get_flashed_messages(with_categories=true)`, dentro de um
     bloco `role="alert"` (WCAG: anúncio imediato por leitor de tela).
  4. E-mail é normalizado no servidor (`.strip().lower()`), como o schema exige
     em `ck_clientes_email_norm`.
  5. A resposta é sempre **302 + redirect** (POST-Redirect-GET): o POST nunca
     devolve HTML, então F5 na página final não reenvia o cadastro.
  6. Senha mínimo 8 alinhada a `docs/VALIDACAO-REGRAS.md` §5 (antes o HTML
     dizia 6).
- **Motivo técnico:** validação de servidor é a única que conta; PRG evita
  reenvio duplicado; `flash` resolve o problema de mensagem que não sobrevive a
  um `redirect`.
- **Alternativas consideradas:**
  - Renderizar `conta.html` direto no POST com a mensagem — quebra o PRG e
    permite reenvio no F5.
  - Validar só no HTML — declaradamente inseguro.
  - Regex completa de e-mail — o schema também não usa; a checagem simples é
    coerente com o banco e suficiente para o MVP.
- **Consequências:**
  - Ainda **não** persiste nada: o `INSERT` com bcrypt é o passo seguinte
    (nova ADR quando entrar).
  - O bloco `.auth__erros` está sem CSS próprio; herda o padrão da página.
  - Categoria `"erro"` já trafega e não é usada — fica pronta para estilizar.
- **Arquivos:** `app.py`, `templates/conta.html`

---

## ADR-019 — Senha com bcrypt, `INSERT` em `bloome.clientes` e sessão assinada

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** com as validações prontas (ADR-018), o cadastro precisava
  persistir o cliente e deixá-lo autenticado.
- **Decisão:**
  1. Senha é gravada **somente** como hash bcrypt: `bcrypt.hashpw(senha, bcrypt.gensalt())`.
     Custo padrão da biblioteca (`2b$12$` = 2¹² rodadas), 60 caracteres no total,
     o que satisfaz `ck_clientes_hash` (`length >= 20`).
  2. A senha em texto puro existe apenas na memória durante a requisição e
     nunca é logada, gravada ou devolvida.
  3. `INSERT` parametrizado (`%s` + tupla) com `returning id_cliente`.
  4. Telefone vazio vai como `NULL` (`whatsapp or None`), porque
     `ck_clientes_telefone` rejeita string vazia.
  5. E-mail duplicado é capturado por `psycopg.errors.UniqueViolation`
     (índice `ux_clientes_email_ativo`), com `rollback()` e mensagem amigável.
     A mensagem é **explícita** no cadastro ("já existe conta, tente entrar");
     no login e no reset ela será genérica, como fazem os sites grandes.
  6. `psycopg.Error` genérico captura o resto (banco fora, rede) — evita 500
     com sucesso parcial.
  7. Autenticação por `session` do Flask: grava `cliente_id` e `cliente_nome`;
     **nunca** senha, hash, CPF ou dado de cartão. O cookie da sessão é
     assinado com `SECRET_KEY`, portanto **legível** pelo cliente — assinatura
     garante integridade, não sigilo.
  8. Após criar a conta, redireciona para `/painel` já logado.
- **Motivo técnico:** bcrypt é lento por projeto (resistente a força bruta em
  GPU), diferente de MD5/SHA-256; o unique do banco é a única garantia real de
  unicidade sob concorrência; a sessão evita re-login imediato.
- **Alternativas consideradas:**
  - `bcrypt.hashpw(senha, bcrypt.gensalt(rounds=14))` — mais seguro, ~4x mais
    lento; desnecessário no MVP, dá para subir depois sem migrar hashes.
  - Guardar `senha` na sessão para pré-preencher — vazamento inaceitável.
  - Autenticação por `itsdangerous`/JWT — complexidade sem ganho no escopo.
- **Consequências:**
  - `/painel` continua **público**: a sessão é gravada, mas nada verifica ainda.
    Proteger a rota (e exibir `cliente_nome` no header) é o passo seguinte.
  - A tabela `clientes` tem trigger que bloqueia `DELETE` físico
    (`trg_clientes_sem_delete`); cadastros de teste só saem por
    `bloome.anonimizar_cliente()`.
  - Conta de teste `teste.1c@teste.local` (id 27) foi criada e **anonimizada**
    ao final do teste.
- **Arquivos:** `app.py`, `docs/DECISOES.md`

---

## ADR-020 — Economia de contexto: hábito de leitura, sem ferramenta extra

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** avaliou-se adotar RTK/Headroom (compressão de saída de
  terminal) e hooks `PostToolUse`. Os comandos do projeto produzem saída
  pequena (centenas de caracteres); o gasto real vem de ler arquivos grandes
  inteiros (`entregaveis/`, `DECISOES.md`, `styles.css`).
- **Decisão:** não instalar ferramenta. Economia via três hábitos:
  leitura cirúrgica (`Grep` + `Read` com trecho), delegação de varredura a
  subagente, e `/clear` por tarefa. Regras registradas no `AGENTS.md`.
- **Motivo técnico:** comprimir saída de 500 caracteres não compensa; o custo
  dominante é o contexto de entrada, não o output de shell.
- **Alternativas consideradas:**
  - RTK/Headroom — ganho marginal neste perfil de uso; mais uma dependência.
  - Hook `PostToolUse` comprimindo Bash — mesmo motivo.
  - Roteamento de modelo — já se usa modelo barato.
- **Consequências:** arquivo grande lido sem `Grep` prévio é considerado erro
  de processo nas revisões. Reavaliar se surgir build/log volumoso.
- **Arquivos:** `AGENTS.md`, `docs/DECISOES.md`

---

## ADR-021 — Ritmo sem a frase obrigatória "pare e espere meu ok"

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** a regra "Ritmo" exigia encerrar toda instrução com
  "pare e espere meu ok", o que virava ruído em respostas de consulta e de
  pergunta.
- **Decisão:** remover a frase obrigatória. Mantêm-se "passo a passo, um de
  cada vez, em português" e a proibição de despejar cinco tarefas juntas.
- **Motivo técnico:** a confirmação explícita continua fazendo sentido em
  mudanças de arquivo/estrutura — isso é coberto pela regra "Não faça sem
  pedir", aplicada por contexto, não mecanicamente em toda resposta.
- **Alternativas consideradas:**
  - Manter só em instruções de código — rejeitada: duplica "Não faça sem pedir".
  - Remover "Não faça sem pedir" também — rejeitada: protege mudanças grandes.
- **Consequências:** pedidos de confirmação passam a ocorrer apenas em
  mudanças grandes ou irreversíveis.
- **Arquivos:** `AGENTS.md`, `docs/DECISOES.md`

---

## ADR-022 — Login, logout e `/painel` protegido por decorador

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o cadastro (ADR-019) já criava a sessão, mas o `/painel`
  continuava público, o header mostrava "Lucas" fixo e o formulário "Entrar"
  era um GET para `/painel` — a senha ia para a URL, o histórico, os logs e o
  header `Referer` de links seguintes.
- **Decisão:**
  1. `POST /conta/entrar` lê `request.form`, normaliza o e-mail
     (`.strip().lower()`) e **não** mexe na senha.
  2. A consulta é parametrizada e filtra `anonimizado_em is null` — conta
     anonimizada não loga.
  3. A senha é conferida com `bcrypt.checkpw`; e-mail inexistente e senha
     errada devolvem a **mesma** mensagem genérica (evita enumeração de
     contas).
  4. Em sucesso, `session.clear()` antes de gravar `cliente_id` e
     `cliente_nome` (session fixation); nenhum segredo entra na sessão.
  5. O decorador `login_requerido` (com `functools.wraps`) protege rotas
     privadas; ele checa só a presença de `cliente_id` na sessão já validada
     pelo Flask. Hoje só o `/painel` usa.
  6. `POST /conta/sair` limpa a sessão **antes** do `flash` (o flash mora na
     sessão) e redireciona para `/conta`.
  7. O formulário "Entrar" vira POST para `/conta/entrar`; "Sair" vira
     `<form method="post">` no header e no painel. GET não altera estado.
  8. O header e a saudação do painel leem `session["cliente_nome"]`; o bloco
     só aparece quando existe `cliente_id`.
  9. Cookie de sessão com `HttpOnly` e `SameSite=Lax` explícitos
     (`SESSION_COOKIE_HTTPONLY`, `SESSION_COOKIE_SAMESITE`). `Secure` fica para
     o deploy com HTTPS.
- **Motivo técnico:** POST-Redirect-GET evita reenvio no F5; a mensagem
  genérica fecha enumeração; o decorador centraliza a regra e reduz a chance de
  esquecer uma rota nova; POST no logout impede disparo por prefetch/crawler;
  HttpOnly e SameSite reduzem roubo de sessão por XSS e CSRF.
- **Alternativas consideradas:**
  - Checar `cliente_id` dentro de cada rota — funciona, mas repete a regra e é
    fácil esquecer.
  - `@app.before_request` com lista de exceções — mais automático, porém fácil
    de bloquear o catálogo por engano.
  - Logout por link GET — quebra a semântica de método seguro.
  - JWT/itsdangerous puro — complexidade sem ganho no MVP.
- **Consequências:**
  - O decorador **não** consulta o banco por requisição: conta anonimizada
    durante a sessão continua logada até o cookie sumir.
  - Ainda **não** há token CSRF; `SameSite=Lax` cobre o caso cross-site mais
    comum, mas não substitui o token.
  - Mensagem de sucesso do login não é exibida porque o painel não renderiza
    `get_flashed_messages()`; evitar `flash` no login até existir um bloco
    global (ou mover o bloco para `base.html`).
  - Pedidos e cartão "Meus dados" do painel continuam fictícios.
  - Testado com `test_client` e cursor falso no fluxo login → painel → logout;
    com `SELECT` real de e-mail inexistente; login real com conta no Supabase
    ainda não testado.
- **Arquivos:** `app.py`, `templates/conta.html`, `templates/base.html`,
  `templates/painel.html`, `static/css/styles.css`

---

## ADR-023 — Fim do Método da Lacuna: a IA escreve e explica

- **Data:** 2026-11-25
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** o Método da Lacuna pedia que o time preenchesse esqueletos com
  lacunas. Na prática, preencher as lacunas travava o andamento, então o método
  foi trocado.
- **Decisão:** a IA passa a **entregar o código completo**, explicando o quê, o
  porquê e como funciona (com foco na lógica HTTP), em passos pequenos. O time
  revisa e aprova antes do próximo passo. O modo auditoria continua disponível
  quando alguém do time escrever código.
- **Motivo:** manter o aprendizado sem travar o projeto; a explicação linha a
  linha preserva o objetivo didático.
- **Alternativas consideradas:**
  - Manter a lacuna e esperar — rejeitada: bloqueava o avanço.
  - Entregar código sem explicação — rejeitada: perde o ensino.
- **Consequências:** `AGENTS.md` atualizado (método, papéis e economia de
  contexto). `docs/CONTEXTO-BLOOME-PARA-IA.md` é briefing histórico e pode
  continuar descrevendo o método antigo.
- **Arquivos:** `AGENTS.md`

---

## ADR-024 — Modo demonstração (mock) e camada `dados.py`

> **Substituída por ADR-026** (2026-11-26): o mock foi removido do projeto.

- **Data:** 2026-11-26
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Status:** Aceita
- **Contexto:** quem clona o repositório não conseguia rodar o app: sem
  `.env`, `app.py` estourava em `SECRET_KEY` e `db.py` tentava conectar com
  `DSN = None`. Isso bloqueava o trabalho paralelo — o front precisava ver o
  fluxo renderizado sem acesso ao Supabase — e impedia um avaliador de testar
  o projeto localmente.
- **Decisão:**
  1. Criar `dados.py` como **camada de dados** entre rota e banco. As rotas do
     catálogo passam a chamar `listar_produtos()`, `buscar_produto()` e
     `listar_relacionados()` em vez de abrir cursor.
  2. `dados.modo_mock()` decide a origem: `MOCK=1` força o mock; sem
     `DATABASE_URL`, mock; com `DATABASE_URL`, Supabase.
  3. O mock reaproveita `catalogo.py` (6 produtos) e devolve **as mesmas
     chaves** que a view — o template não muda.
  4. Sem `SECRET_KEY` e em modo mock, o app usa uma chave de demonstração
     explicitamente insegura; sem `.env` mas com banco configurado, continua
     levantando `RuntimeError`.
  5. Em modo mock, `POST /conta/entrar` e `POST /conta/criar` respondem com
     `flash` explicando que a conta exige o banco real, em vez de dar 500.
- **Motivo técnico:** separa "de onde vem o dado" de "como o dado é exibido".
  O mock fica em **um arquivo só**, nunca no template; trocar mock por dado
  real é automático quando o `.env` existe. Permite que o front seja
  desenvolvido em paralelo, na mesma branch, por quem não tem credencial.
- **Alternativas consideradas:**
  - Mandar `DATABASE_URL` para o colega — rejeitada: credencial de escrita em
    histórico de conversa; e o backup do free tier é inexistente.
  - PostgreSQL local com Docker — adiada: não se sabe se o SQL do Supabase roda
    limpo em Postgres puro (grants/roles), e não resolve o clone sem instruções.
  - Deploy público só (Render/Vercel) — insuficiente: não permite rodar local.
- **Consequências:** dois caminhos de leitura no catálogo. O mock deve ficar
  pequeno e restrito a leitura; telas novas seguem o mesmo padrão
  (`dados.py` → aba `MOCK`). `README.md` e `.env.example` atualizados.
- **Arquivos:** `dados.py`, `app.py`, `.env.example`, `README.md`

---

## ADR-025 — Modal de produto compartilhado + favoritos data-driven

- **Data:** 2026-11-26
- **Autor:** Claude *(escreveu e registrou)* · Equipe Bloome *(solicitou)*
- **Status:** Aceita
- **Contexto:** o card com modal de detalhes existia só em `/produtos`, com
  todo o HTML e o JS embutidos no template. A página `/favoritos` repetia
  cards em HTML estático (nomes, preços e fotos hardcoded) — e os ids `1/3/6`
  que os links apontavam não existem no banco real (ids 24–39), o que
  geraria 404 ao rodar com `DATABASE_URL`. Pedido do time: "na aba
  favoritos, faça as mesmas mudanças que fizemos na aba produtos".
- **Decisão:**
  1. Extrair `<template>`s + `<dialog>` + toast para a parcial
     `templates/_modal-produto.html` e o script para
     `static/js/modal-produto.js` (padrão do projeto: JS em `static/js/`).
     `/produtos` e `/favoritos` dão `{% include %}` no mesmo bloco —
     uma única fonte de verdade para o modal.
  2. O JS deixa de buscar o card pela classe `.product` e passa a
     resolver `gatilho.closest('article')`: qualquer card com
     `data-abrir-produto` ganha o comportamento de "card clicável"
     sem classe específica; links dentro do card (ex.: "Remover dos
     favoritos") mantêm o próprio comportamento.
  3. `/favoritos` passa a receber os **3 primeiros produtos do
     catálogo** via `dados.listar_produtos()[:3]` (mock e real).
     Enquanto a tabela de favoritos não existir, "favoritos" é um
     mock visual alimentado pelos mesmos dados do catálogo.
- **Motivo técnico:** duplicar ~120 linhas de HTML + JS em dois
  templates obrigaria sincronizar qualquer ajuste futuro do modal em
  dois lugares; e o mock hardcoded deixava a página quebrada (404) no
  modo real. Dados vindos da camada `dados.py` garantem os mesmos
  campos — incluindo `cores` — nos dois modos.
- **Alternativas consideradas:**
  - Manter favoritos estáticos e hardcodar cores nos `<template>`s —
    rejeitada: dados inventados na UI e 404s no banco real.
  - Ids fixos `1/3/6` com estado vazio no modo real — rejeitada: a
    página esvaziaria silenciosamente ao ligar o banco; "3 primeiros"
    funciona nos dois modos.
- **Consequências:** o link "Remover dos favoritos" continua no-op
  (sem persistência); a tabela de favoritos + rotas segue como
  pendência do roadmap. Mudanças futuras no modal passam a ser feitas
  em `static/js/modal-produto.js` / `_modal-produto.html`.
- **Arquivos:** `static/js/modal-produto.js`, `templates/_modal-produto.html`,
  `templates/produtos.html`, `templates/favoritos.html`, `app.py`,
  `static/css/styles.css`

---

## ADR-026 — Sem mock: toda consulta vai ao Supabase

- **Data:** 2026-11-26
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** a ADR-024 criou o modo demonstração para rodar sem `.env`.
  O banco real foi conectado no mesmo dia e passou a ser a única fonte
  verdadeira; manter dois caminhos de leitura deixava código morto e dúvida
  sobre qual ramo rodava.

- **Decisão:**
  1. Remover `modo_mock()`, `_mock_lista()`, `_mock_cores()`, `_CORES_MOCK` e
     os ramos `if modo_mock()` de `dados.py`. Só sobra SQL.
  2. Remover `catalogo.py` (a lista de 6 produtos escrita à mão).
  3. Remover de `app.py`: a `SECRET_KEY` insegura de demonstração, a entrada
     fake em `/conta/entrar`, o cadastro fake em `/conta/criar` e a tarja de
     demonstração do painel.
  4. Sem `SECRET_KEY` ou `DATABASE_URL`, o app **falha na inicialização** com
     erro claro — não há plano B.
  5. Variável `MOCK` e documentação do modo demonstração saem de
     `.env.example` e `README.md`.

- **Alternativas consideradas:**
  - Manter o mock como fallback — rejeitada: dois caminhos para o mesmo dado,
    mock envelhece e confunde a leitura.
  - Manter só a flag `MOCK=1` — rejeitada: sem outro dado fictício, a flag
    não tem função.

- **Consequências:** clonar o repositório exige `.env` com Supabase para
  rodar; o teste do projeto passa a usar o banco real (apenas leitura no
  catálogo). `dados.py` ganha `id_variacao` em `buscar_produto` para o passo 2
  do carrinho.

- **Arquivos:** `dados.py`, `app.py`, `catalogo.py` (removido),
  `templates/painel.html`, `.env.example`, `README.md`

---

## ADR-027 — Carrinho na sessão: referência à variação, não cópia do produto

- **Data:** 2026-11-26
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** o detalhe do produto agora tem um formulário que envia a cor
  escolhida (`POST /carrinho/adicionar`). Era preciso decidir o que guardar na
  `session` — cookie assinado, legível pelo visitante — e como validar.

- **Decisão:**
  1. A sessão guarda **apenas** `[{"id_variacao": int, "quantidade": int}]`.
     Nome, cor e preço são relidos do banco na hora de exibir (passo 3).
  2. O POST valida no servidor: o `id_variacao` precisa existir **e** estar
     disponível para aquele `id_acessorios`; entrada inválida → `flash` + 302.
  3. Adicionar a mesma variação duas vezes soma `quantidade` em vez de criar
     outra linha.
  4. Resposta segue POST-Redirect-GET (302 de volta ao detalhe do produto).

- **Alternativas consideradas:**
  - Guardar nome/preço/imagem na sessão — rejeitada: preço no cookie fica
    velho e é dado do cliente; cálculo de dinheiro pertence ao backend.
  - Carrinho em tabela do banco — adiada para o checkout (passo 4), quando o
    pedido vira registro transacional.

- **Consequências:** o passo 3 precisa de uma função em `dados.py` que receba
  os `id_variacao` e devolva os detalhes atuais para renderizar o carrinho. O
  total é sempre recalculado no servidor.

- **Arquivos:** `app.py`, `dados.py`, `templates/produto.html`,
  `static/css/styles.css`

---

## ADR-028 — Checkout do MVP: login no clique, Correios "em breve", pedido em transação

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** passo 4. O schema exige `id_cliente` em `pedidos`, e o
  `CHECK ck_pedidos_endereco` exige endereço completo quando `tipo_entrega =
  'correios'`. O MVP não tem API dos Correios nem gateway de pagamento — o
  objetivo é o fluxo funcionando de ponta a ponta.

- **Decisão:**
  1. `POST /carrinho/finalizar` exige conta. Sem sessão, responde `302` para
     `/conta?next=/carrinho`; entrar ou criar conta **preserva o carrinho** e
     volta para o `next` (validado como caminho interno, contra open redirect).
  2. O rádio dos Correios continua visível, mas `disabled` e marcado
     **"em breve"**. O servidor também recusa se o valor chegar.
  3. O pedido nasce numa **transação única**: `INSERT` em `pedidos` →
     `INSERT` nos `itens_pedidos` (triggers de preço/custo/validade) →
     `verificar_estoque_pedido`. Qualquer falha → `rollback` e carrinho
     intacto; sucesso → `commit`, carrinho esvaziado e `302` para
     `/carrinho?pedido=#BLO-XXXX`.
  4. Preço e custo vêm dos triggers do banco; o formulário envia só
     `id_variacao` e `quantidade`.
  5. Os campos Nome e WhatsApp saem do carrinho: os dados vêm da conta.

- **Alternativas consideradas:**
  - Exigir login antes de montar o carrinho — rejeitada: atrito desnecessário.
  - Criar conta dentro do checkout — adiada: `/conta` já tem as abas e o
    `next` resolve o retorno com menos código.
  - Coletar endereço dos Correios agora — adiada: sem API de frete, no MVP o
    envio fica "em breve" e o contato é pelo WhatsApp.

- **Consequências:** status fica `aguardando_pagamento` até o passo 5
  (Mercado Pago). Ainda sem token de idempotência explícito no formulário:
  o POST-Redirect-GET e o carrinho esvaziado cobrem o caso comum de
  duplo clique. O passo dos Correios precisará de endereço + frete.

- **Arquivos:** `app.py`, `templates/carrinho.html`, `templates/conta.html`,
  `static/css/styles.css`

---

## ADR-029 — Pagamento simulado no checkout: pedido nasce pago e "em preparação"

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** a ADR-028 deixava o pedido em `aguardando_pagamento` até o
  Mercado Pago (passo 5). O time decidiu que, no MVP de portfólio, o fluxo
  precisa dar a sensação de compra concluída: nada de "pague pelo WhatsApp".

- **Decisão:**
  1. Depois de criar o pedido e validar o estoque, o checkout chama
     `bloome.confirmar_pagamento(id, null, null)` — a função que o banco já
     tem para **confirmação manual**: recheca estoque, baixa os insumos e
     marca o pedido como `pago`.
  2. Em seguida o pedido vai para `em_producao`; a tela mostra
     **"Em preparação"** e **"Pagamento aprovado"**.
  3. Removidos os textos de pagamento por WhatsApp do checkout e da
     página do pedido.

- **Alternativas consideradas:**
  - Mostrar "Aguardando pagamento" — rejeitada pelo time: quebra a sensação
    de MVP real.
  - Gerar QR Pix falso — rejeitada: QR de pagamento que não funciona é pior
    que não ter QR.
  - Só esconder o status na tela — rejeitada: o banco diria uma coisa e a
    tela outra; a simulação usa o caminho real de confirmação.

- **Consequências:** pedidos feitos no MVP **baixam estoque de verdade**;
  `cancelar_pedido` devolve os insumos. O passo 5 (Mercado Pago) deve
  remover a chamada de simulação e deixar o webhook assinar a confirmação.

---

## ADR-030 — URL do produto: slug do nome no lugar do ID numérico

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(implementação e registro)*
- **Contexto:** o detalhe do produto era `/produtos/<int:produto>`
  (`/produtos/1`, `/produtos/3`…). ID na URL não diz nada a quem lê nem a
  buscadores, e o time pediu o nome da peça no endereço.

- **Decisão:**
  1. A rota passa a `@app.route("/produtos/<slug>")`: `/produtos/colar-inicial`.
  2. O **slug** é derivado do `nome_acessorios` por `dados._slug` — NFKD
     separa o acento, o filtro `combining` descarta, `re.sub` troca o resto
     por hífen. (`"Cordão Lua"` → `"cordao-lua"`.)
  3. O slug **não existe no banco**; é calculado na leitura e anexado a todo
     produto que sai de `dados.py` (`listar_produtos`, `buscar_produto`,
     `listar_relacionados`).
  4. `buscar_produto(slug)` resolve slug → id comparando em Python (o catálogo
     é pequeno) e então chama `buscar_produto_por_id`, que continua sendo a
     consulta por ID usada pelo carrinho.
  5. URLs de ID deixam de existir: `/produtos/1` responde **404**, sem
     redirect de compatibilidade — não há fluxo antigo para preservar.

- **Alternativas consideradas:**
  - Coluna `slug` no banco — rejeitada por ora: exige DDL e migration para um
    dado totalmente derivável do nome; pode virar ADR própria se o catálogo
    crescer e a busca em Python pesar.
  - Manter as duas rotas (`<int>` e `<slug>`) — rejeitada: dois endereços
    para a mesma página confundem SEO e criam conteúdo duplicado.

- **Risco conhecido:** dois produtos com o mesmo nome geram o mesmo slug (o
  primeiro na ordem do catálogo vence). No catálogo atual não há duplicados;
  se aparecer, adicionar sufixo (`-2`) ou coluna `slug` no banco.

- **Arquivos:** `dados.py`, `app.py`, `templates/index.html`,
  `templates/produto.html`, `docs/DECISOES.md`
  Pedidos criados nesta fase ficam com `gateway_payment_id` nulo.

- **Arquivos:** `app.py`, `templates/pedido.html`, `templates/checkout.html`

---

## ADR-030 — Home com os dois catálogos do PDF e fotos reais

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** o PDF `docs/referencias/Catalogo-BLOOME.pdf` tem dois
  volumes: o **Catálogo Bloome** (12 peças) e a **Cápsula Maré** (4 peças).
  O banco não tem coluna de coleção — só `categoria_acessorio`
  (Cordão/Colar/Chocker), que atravessa os dois.

- **Decisão:**
  1. A home mostra o herói com a foto de capa do PDF
     (`hero-bloome.jpg`) e, descendo, os dois catálogos: **Catálogo
     Bloome** e **Cápsula Maré** (esta com banner `capsula-mare.jpg`).
  2. A separação Cápsula Maré ↔ resto fica em `dados.CAPSULA_MARE`, por
     **nome de produto**, até existir uma coluna em `bloome.acessorios`.
  3. As fotos do herói e do banner foram extraídas do próprio PDF.
  4. A página `/produtos` continua agrupada por **tipo** (Cordões,
     Colares, Chockers), não por catálogo.

- **Alternativas consideradas:**
  - Criar `acessorios.colecao` agora — adiada: exige migração, ADR de
    banco e ajuste das views; o MVP prioriza o fluxo.
  - Home com as categorias como antes — rejeitada: não refletia o PDF.

- **Consequências:** produto novo entra no Catálogo Bloome até a coluna
  existir; renomear um produto da cápsula o move para o catálogo
  principal silenciosamente (a lista é por nome). O véu do herói é só
  no lado do texto para a foto continuar viva.

- **Arquivos:** `dados.py`, `app.py`, `templates/index.html`,
  `static/css/styles.css`, `static/imgs/hero-bloome.jpg`,
  `static/imgs/capsula-mare.jpg`

---

## ADR-031 — `/produtos` agrupada por catálogo (com volta fácil)

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** a home passou a mostrar os dois catálogos do PDF
  (ADR-030), mas `/produtos` continuava separada por tipo (Cordões,
  Colares, Chockers). Duas lógicas para a mesma vitrine confundem — e o
  PDF vende a Cápsula Maré como bloco, não diluída nos tipos.

- **Decisão:**
  1. `/produtos` passa a ter as mesmas seções da home: **Catálogo
     Bloome** e **Cápsula Maré**, com todos os produtos e o mesmo modal
     de visualizar.
  2. `dados.listar_colecoes` (agrupamento por tipo) **fica no código**,
     documentada, para o futuro filtro "Cordões · Colares · Chockers" e
     para reverter o agrupamento com uma linha.
  3. A troca foi feita em commit separado, depois de um checkpoint do
     estado anterior.

- **Alternativas consideradas:**
  - Manter por tipo — rejeitada: inconsistente com a home.
  - Filtro por tipo agora — adiado: 16 peças não justificam o custo;
    volta como fileira de atalhos quando a vitrine crescer.

- **Consequências:** para voltar ao agrupamento por tipo basta trocar
  `catalogos=dados.listar_catalogos()` por
  `colecoes=dados.listar_colecoes(limite=None)` na rota e o laço do
  template; ou `git revert` do commit desta mudança.

- **Arquivos:** `app.py`, `dados.py`, `templates/produtos.html`

---

## ADR-032 — Favoritos persistentes, com login e seção no painel

- **Data:** 2026-11-27
- **Status:** Aceita
- **Autor:** Equipe Bloome *(decisão)* · Claude *(registro)*
- **Contexto:** favoritos eram mock (3 primeiros do catálogo, ADR-025).
  O time pediu favoritos de verdade e fáceis de ver no painel.

- **Decisão:**
  1. Nova tabela `bloome.favoritos` (`id_cliente` + `id_acessorios`,
     chave composta, FKs, `criado_em`) em `db/08_favoritos.sql`.
  2. Favoritar **exige login**: sem sessão, `302 /conta?next=...` e
     volta para a página de origem (o coração já enviado não se perde
     porque o redirect é POST-Redirect-GET).
  3. `POST /favoritos/<id>` **alterna** (insere ou remove, com
     `on conflict do nothing`) e devolve para o referrer validado.
  4. Coração na página do produto e no modal de visualizar; estado
     `aria-pressed` e rótulo "Adicionar/Remover dos favoritos".
  5. `/painel` mostra até 4 favoritos + link para a lista completa.
  6. `/favoritos` passa a exigir login e lista os favoritos reais.

- **Alternativas consideradas:**
  - Favoritar na sessão (sem conta) e migrar no login — adiada: mais
    código e casos de borda sem ganho no MVP.
  - Coração em todo card — rejeitada: conflita com o clique que abre o
    modal e pede CSS extra; detalhe + modal cobrem o uso.

- **Consequências:** favoritos só existem para contas. A migration é
  idempotente (`if not exists`) e foi aplicada com script avulso, porque
  `db/aplicar.py` aborta em schema existente (ADR-014). Remover o
  favorito não apaga produto nem conta (FKs sem cascade).

- **Arquivos:** `db/08_favoritos.sql`, `dados.py`, `app.py`,
  `templates/_modal-produto.html`, `templates/produto.html`,
  `templates/favoritos.html`, `templates/painel.html`,
  `static/css/styles.css`

---

## ADR-033 — Modal de produto aposentado: card leva à página grande

- **Data:** 2026-11-27
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Aceita — substitui a ADR-025
- **Contexto:** duas formas de ver o mesmo produto (modal no catálogo e
  página `/produtos/<slug>`) com comportamentos diferentes. O modal é
  `<dialog>` preenchido por `<template>` + JS, não tem URL própria (não
  dá para compartilhar), e o dono o considerou visualmente ruim.
- **Decisão:** existe **uma** forma de ver produto — a página
  `/produtos/<slug>`. O card inteiro é o link (o "Visualizar" é um
  `span` estilizado de botão, para não aninhar link em link). O seletor
  de quantidade, que só existia no modal, passa a viver na página do
  produto.
- **Alternativas consideradas:**
  - Manter modal + página — rejeitada: dois padrões para a mesma coisa,
    e o modal não tem endereço próprio.
  - Modal só para "olhar rápido" — rejeitada: duplica markup e JS.
- **Consequências:** `_modal-produto.html` e `modal-produto.js` ficam no
  repositório **sem uso** (mantidos para rollback barato: basta voltar a
  incluir o parcial). Como o navegador "volta" para a página em que a
  pessoa estava, a posição de rolagem é restaurada — não é preciso JS.
  Favoritos continuam: o coração vive no card das páginas e na página do
  produto.
- **Arquivos:** `templates/produtos.html`, `templates/favoritos.html`,
  `templates/produto.html`, `templates/_modal-produto.html`,
  `static/js/modal-produto.js`

---

## ADR-034 — Catálogo completo mora só na home; `/produtos` vira redirect

- **Data:** 2026-11-27
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Aceita — substitui a ADR-031
- **Contexto:** a home já renderiza os dois catálogos com todas as 16
  peças e a mesma grade de cards de `/produtos`. Manter uma segunda
  página com o mesmo conteúdo obrigava a pessoa a ir e voltar para
  comparar, e duplicava manutenção de template.
- **Decisão:** a home é o catálogo. O botão "Ver catálogo completo" do
  hero é âncora (`#catalogo-bloome`) e desce a página com o header fixo
  acompanhando. `GET /produtos` responde **301** para
  `/#catalogo-bloome`: link antigo (favorito do navegador, mensagem no
  WhatsApp) continua funcionando e o navegador passa a ir direto na
  próxima vez.
- **Alternativas consideradas:**
  - Apagar a rota e deixar 404 — rejeitada: quebra link compartilhado.
  - Manter as duas páginas — rejeitada pelo dono: experiência duplicada.
- **Consequências:** `templates/produtos.html` fica no repositório sem
  uso (rollback = devolver o `render_template` na rota). `/produtos/<slug>`
  (página do produto) **não muda**. `listar_colecoes` segue parada,
  disponível para um futuro filtro por tipo na home.
- **Arquivos:** `app.py`, `templates/index.html`, `templates/base.html`,
  `templates/carrinho.html`, `templates/favoritos.html`,
  `templates/produto.html`, `static/css/styles.css`

---

## ADR-035 — Produção free: Render + Supabase com keep-alive externo

- **Data:** 2026-12-15
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Aceita
- **Contexto:** o site caiu com `500` porque o projeto Supabase free
  pausa após ~7 dias sem atividade real no banco (query). O Render free
  também dorme após ~15 min sem acesso. O projeto precisa ficar no ar
  como produção de portfólio sem custo mensal por enquanto.
- **Decisão:** manter o Supabase como único banco e o Render free como
  hospedagem, com um **keep-alive externo** (cron-job.org, GET na home a
  cada 10 min). A home foi escolhida no lugar de uma rota `/health`
  porque já consulta o banco, não cria superfície nova e serve de teste
  real. O serviço foi recriado como `bloome-catalogo`; o subdomínio
  `*.onrender.com` é imutável e `bloome.onrender.com` já pertence a
  outro app, por isso não há como remover o sufixo sem domínio próprio.
- **Alternativas consideradas:**
  - Neon free — rejeitado **por ora**: não pausa o projeto, mas o ping
    24/7 consumiria as 100 CU-horas/mês e suspenderia o compute.
  - Render Starter (US$ 7/mês) + Neon Launch — adiado: é o caminho para
    produção paga, quando houver orçamento.
  - Rota `/health` protegida por token — adiada: sem ganho relevante
    sobre pingar a home.
- **Consequências:** o ping usa ~730 das 750 h/mês do Render free; um
  deploy extra pode encostar no limite e suspender o serviço até a
  virada do mês. O cron-job.org desativa jobs após 25 falhas seguidas;
  monitoramento por e-mail é obrigatório. Se a política do Supabase
  mudar, migrar para Neon Launch. Domínio próprio (`bloome.com.br`) fica
  como próximo passo de imagem.
- **Arquivos:** `docs/DECISOES.md`, `README.md` (link do site)

---

## ADR-039 — Direções interativas de home para o "nível 2" visual (worktree `preview-visual-conversao`)

- **Data:** 2026-12-16
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Em progresso (protótipos; nada promovido ainda)
- **Contexto:** as três visuais anteriores (`main`, `preview-paleta-aurea`,
  `preview-visual-moderno`) não agradaram: o dono pediu **interatividade e
  animação** (referências: página da AgentFlow com etiquetas que caem e se
  organizam em colunas + pausa; landing "Veio", da biblioteca ProfitizeBuild,
  onde o scroll dirige a foto até virar o produto) e rejeitou o visual
  "editorial quente" da ADR-038 por ter "cara de IA" (creme + serifa itálica +
  pill + eyebrows em caixa alta). A identidade deve orbitar a esfera atual da
  Bloome, agora ancorada no **Catálogo em PDF da dona**
  (`_interno/referencias/Catalogo-BLOOME.pdf`, 12 páginas, não versionado),
  cuja paleta/fontes/logo/textos foram extraídos por script e refinados em
  `docs/DESIGN-SYSTEM-BLOOME.md`. O MCP `https://mcp.profitize.com.br/mcp`
  está bloqueado (401/OAuth + planos pagos; `claude mcp add --transport http
  --scope user profitize https://mcp.profitize.com.br/mcp` + `/mcp` →
  Authenticate); a página pública `/build/templates` foi consultada só como
  repertório de interações (Veio, Prega, Breu, Malu Maré, Argila, etc.).
- **Decisão:**
  1. **Worktree/branch isolados:** pasta `../bloome-visual-conversao`, branch
     `preview-visual-conversao` criada a partir de `main`, recebendo as 17
     fotos de produto em alta resolução (1000×1250) copiadas de
     `preview-visual-moderno` (ADR-038). `main`, `styles.css` e
     `templates/index.html` não são tocados.
  2. **Superfície de protótipo:** blueprint `prototipos.py` (rota
     `/prototipos`) + `templates/prototipos/harness.html` + 3 parciais. O
     harness segue a skill `prototype` (`.agents/skills/prototype/`):
     picker flutuante com CSS/JS verbatim do `PICKER.md`, teclas 1–3,
     ←/→, R (replay), estado em `?v=1|2|3`, troca instantânea por re-mount
     em `<template>`. Dados (16 peças, preços, status, links e carrinho)
     vêm do Supabase via `dados.listar_catalogos()` — nada de preço fixo.
  3. **Design system derivado do PDF e refinado** (`docs/DESIGN-SYSTEM-BLOOME.md`):
     cores `vinho #772E3F`, `creme #E8DEDC`, `malva #B98E98`,
     `azul-maré #6989D3`, `azul-noite #243156`, `creme-ouro #DBD287`,
     `dourado #E6A82E`, `tinta #2A1118`; fontes Google **Playfair Display**
     (serifa ≈ TanHarmony), **Playball** (script ≈ MoonTime), **Poppins**
     (≈ CerebriSans) e **Lato**; ornamento ✦; correção dos pares que
     reprovavam AA no PDF (ex.: `#CB9398`/creme = 1,95:1).
  4. **Assets novos extraídos do PDF** (versionados em `static/imgs/`):
     19 pingentes recortados em `pingentes/*.jpg` (renderizados a 2,4× e
     recortados das páginas 8–10, fundo `#E7DEDB`) e fotos de lifestyle
     `look-vermelho.jpg`, `look-preto.jpg`, `mare-sol.jpg`.
  5. **Três direções, cada uma com um eixo próprio:**
     - **Fluxo** — pop gráfico/movimento: hero vinho com etiquetas de peça
       que caem em gravidade e se organizam em 2 colunas (Catálogo Bloome 12 /
       Cápsula Maré 4) com contadores, banner e botão pausar/retomar/rever.
       Animação única em WAAPI (um `Animation` por etiqueta com keyframes
       multi-offset: queda → repouso → organização), só `transform`/`opacity`,
       seed determinística, pausa = `Animation.pause()` (contadores leem
       `currentTime`), `prefers-reduced-motion` mostra o estado organizado
       estático, marquee em CSS linear pausado fora da viewport.
     - **Cinema** — foto dirigida pelo scroll ("filme sem vídeo"): seção
       280vh com palco `position: sticky`, `view-timeline` + `animation-range`
       para `clip-path` da foto hero-bloome expandir até full-bleed, título
       sair e card "Cordão Amarração — R$ 30" (peça usada pela modelo da
       esquerda) aparecer; fallback estático acessível fora de
       `@supports (animation-timeline: view())` e em reduced-motion.
     - **Vitrine** — conversão: hero escuro com destaque rotativo de 4
       produtos (crossfade em `transition`, dots + pausar/retomar, sem
       avanço automático em reduced-motion), catálogo claro com filtros
       `aria-pressed` (Todas/16, Catálogo Bloome/12, Cápsula Maré/4) +
       `aria-live`, banda Cápsula Maré que filtra e rola até o catálogo.
  6. **Acessibilidade e movimento** seguem `.agents/skills/` do Emil
     Kowalski (`emil-design-eng`, `animate`, `choreograph`, `prototype`,
     `review-animations`, `acessibilidade`): foco visível ≥3:1 por seção,
     alvos ≥44px, `aria-hidden` nos visuais decorativos, hover só em
     `(hover: hover) and (pointer: fine)`, sem `transition: all`/`ease-in`
     em UI (exceção: queda por gravidade do hero), stagger não uniforme.
- **Alternativas consideradas:**
  - Continuar editando `styles.css` da `preview-visual-moderno`: descartado —
    o dono pediu construir do zero, sem partir daquela estrutura.
  - Usar só o site da ProfitizeBuild como fonte: descartado — MCP exige
    OAuth/plano pago (401) e os prompts são pagos; ficou o repertório público
    + o PDF da dona + as referências enviadas pelo dono.
  - Copiar as cores do PDF literalmente: descartado — vários pares
    reprovam AA; o design system mantém os átomos e corrige os contrastes.
  - Vídeo real no hero estilo "Veio": descartado — não há vídeo nos assets;
    a coreografia de foto com scroll substitui (sem peso de mídia).
- **Consequências:** a branch `preview-visual-conversao` é uma prévia
  descartável: ao escolher a direção, a Fase 6 da skill `prototype` promove a
  vencedora para `templates/index.html` (e `produto.html` se combinado) e
  apaga a superfície `/prototipos` + este blueprint. **Estado no commit de
  handoff:** Fluxo implementada e testada em desktop/estados; Cinema e
  Vitrine ainda com placeholders (ver `HANDOFF.md` para o plano exato). O PDF
  original e `_scratch/` ficam só na máquina do dono.
- **Arquivos:** `app.py`, `prototipos.py`, `templates/prototipos/*`,
  `static/css/prototipos/*`, `static/js/prototipos/*`,
  `static/imgs/pingentes/*`, `static/imgs/look-*.jpg`,
  `static/imgs/mare-sol.jpg`, `static/imgs/*.jpg` (17 fotos atualizadas),
  `docs/DESIGN-SYSTEM-BLOOME.md`, `docs/DECISOES.md`, `HANDOFF.md`

---

## ADR-040 — Cinema e Vitrine implementadas + verificação das 3 direções (complementa a ADR-039)

- **Data:** 2026-12-16
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Proposta — as 3 direções estão prontas e verificadas; nada foi
  promovido para produção e aguarda-se a escolha do dono (Fase 6 da skill
  `prototype`)
- **Contexto:** no commit `bd8a604` (ADR-039) só a Fluxo estava implementada;
  Cinema e Vitrine eram placeholders. Esta ADR registra a implementação das
  duas, os ajustes feitos, o que foi verificado e o que ainda depende de teste
  humano. Não substitui a ADR-039 (as 3 direções e o design system continuam os
  mesmos).
- **Decisão / implementação:**
  - **Cinema (`?v=2`)** — `templates/prototipos/cinema.html`,
    `static/css/prototipos/cinema.css`, `static/js/prototipos/cinema.js`
    (no-op): "filme sem vídeo" 100% CSS scroll-driven. `.cn-film` com 280vh e
    `view-timeline-name: --cn-film`; `.cn-stage` sticky, `height: calc(100svh -
      var(--cn-header-h))` e `top: var(--cn-header-h)` (72px desktop / 64px
    mobile) para o header sticky não cobrir o palco. `clip-path` da foto
    `hero-bloome.jpg` expande de card arredondado até `inset(0)` e `img` faz
    `scale(1.12 → 1)` em `contain 0% → 78%`; `.cn-intro` sai com fade +
    `translateY(-24px)` em `0% → 38%`; `.cn-spot` entra em `55% → 82%` com
    dados reais do banco (`cordao-amarracao`, R$ 30,00, "Volta em breve", link
    `/produtos/cordao-amarracao`, `aria-label="Peça em destaque"`). Desvios
    combinados: inset inicial `inset(6% 5% 48% 5% round 26px)` no desktop e
    `inset(5% 5% 36% 5% round 20px)` no mobile (em vez de 30%) para a foto não
    invadir o título no estado inicial. Fallback estático (foto em card,
    intro e destaque visíveis, sem sticky/280vh) é a base CSS; o scroll-driven
    só existe em `@media (prefers-reduced-motion: no-preference) { @supports
    (animation-timeline: view()) { … } }`. Depois do filme: catálogo Bloome
    (12 peças, grade 4/2), Cápsula Maré (`#243156`, `capsula-mare.jpg`, 4
    cards), "Três passos, uma peça sua." (01–03 + faixa de pingentes reais),
    CTA final, footer com wordmark `BLOOME` + ✦. Keyframes usam `visibility`
    discreta junto de `opacity`/`transform` para tirar a intro e o destaque da
    ordem de foco/leitor de tela quando escondidos.
  - **Vitrine (`?v=3`)** — `templates/prototipos/vitrine.html`,
    `static/css/prototipos/vitrine.css`, `static/js/prototipos/vitrine.js`
    (`window.VP.vitrine` com cleanup): tema escuro (tinta/`#1E0D13` + creme +
    ouro/vinho), header sticky escuro com sacola/entrar reais, hero em 2
    colunas com H1 "Do seu jeito, feito à mão.", CTAs ("Ver o catálogo
    completo ↓", "Cápsula Maré →") e 3 garantias (feito à mão, retirada
    grátis/Uber Flash, Pix/débito/crédito). Destaque rotativo com 4 peças
    reais buscadas por slug em `catalogos` (`cordao-coracao`,
    `colar-sao-bento`, `chocker-estrela-do-mar`, `colar-peixe-colorido`):
    slides empilhados com crossfade por `transition` (opacity 500ms ease +
    scale 1.04→1 700ms `--vt-ease-out`), índice `01/04`, dots de 44px com
    `aria-current`, botão pausar/retomar (`aria-pressed` + rótulo dinâmico),
    auto-avanço de 4s, sem auto-avanço em `prefers-reduced-motion`, slides
    inativos com `inert` + `aria-hidden="true"` e o timer não avança sobre
    slide que contém o foco. Catálogo claro (`#E8DEDC`, cards `#FBF8F7`) com
    filtros `role="group"` + `aria-pressed` (Todas 16 / Catálogo Bloome 12 /
    Cápsula Maré 4), cards filtrados por `hidden` e contagem em
    `role="status" aria-live="polite"` ("Mostrando N peças…"). Banda Cápsula
    Maré (azul-noite + `mare-sol.jpg`) com botão "Ver as 4 peças" que aplica o
    filtro `mare`, rola até o catálogo (suave só sem reduced-motion) e foca o
    botão de filtro. "Como comprar" em 3 passos, CTA final e footer com
    wordmark `BLOOME`. Tudo escopado em `.vp-vitrine`.
  - **Ajustes fora das variantes:** `harness.html` recebeu
    `<link rel="icon" href="data:,">` para eliminar o 404 de `/favicon.ico`
    que aparecia no console (chrome do harness; picker intacto);
    `fluxo.css` trocou `overflow-x: hidden` por `clip` no root (o `hidden`
    criava contêiner de scroll e quebrava o `position: sticky` do header; o
    `clip` mantém o sticky e não gera overflow). O bug de contraste do CTA
    primário da Fluxo (`.vp-fluxo a` sobrescrevendo `.fx-btn--cream`) foi
    corrigido com `:where(a)`/`:where(button)`.
- **Validação (2026-12-16):** Chromium headless via `puppeteer-core` local
  contra o servidor Flask em `127.0.0.1:5058` (com auto-reload), mais o
  harness interativo:
  - **Screenshots** 1440×900 e 390×844 (fold, página inteira e estados das 3),
    sem overflow horizontal (`scrollWidth == innerWidth` em 1440 e 390).
  - **Fluxo:** estados da animação (`tocando → pausado → tocando → fim`),
    `aria-pressed`/rótulos dinâmicos, contadores finais 12/4, CTA "Ver o
    catálogo ↓" com cor de texto legível, "Rever" reinicia a timeline;
    reduced-motion mostra estado final organizado, contadores 12/4, banner
    visível, botão de pausa oculto e marquee sem animação.
  - **Cinema:** scroll no início/meio/fim do filme (desktop e mobile): foto
    parte de `inset(6% 5% 48% ...)`/mobile `inset(5% 5% 36% ...)` com `scale
    1.12` e termina em `inset(0)`/`scale 1`; `.cn-intro` termina com
    `opacity 0` + `visibility: hidden`; `.cn-spot` termina com `opacity 1`,
    visível e com texto real "Cordão Amarração R$ 30,00 · Volta em breve";
    fallback reduced-motion estático (sem sticky/280vh, foto, intro e
    destaque visíveis).
  - **Vitrine:** auto-avanço (após 4s), dots, pausa/retomada (não avança
    pausado), filtros (16/12/4) e texto do `aria-live`, banda Cápsula Maré
    (aplica filtro, rola até `#vt-catalogo` deixando-o a 84px do topo e foca o
    botão de filtro), foco no link do slide impede o auto-avanço de
    escondê-lo, 21 imagens carregam após rolar, reduced-motion sem
    auto-avanço e com troca manual instantânea (`transition: 0s`), foco
    visível creme nas seções escuras e tinta nas claras, ordem de Tab inclui
    skip link/header/hero/dots.
  - **Console:** sem erros/avisos nem respostas HTTP ≥400 nas 3 variantes
    (após o stub de favicon). Atalhos do harness testados por teclado: `1`,
    `→`, `R` trocam/remontam e persistem `?v=N`.
  - **Não testado (exige humano):** Firefox/Safari reais (o fallback por
    `@supports` cobre a ausência de `animation-timeline`), leitor de tela
    (NVDA/VoiceOver), zoom 200%, toque em aparelho real e daltonismo. Os
    contrastes de texto usam os pares medidos de `docs/DESIGN-SYSTEM-BLOOME.md`;
    o overlay do destaque da Vitrine tem gradiente escuro sobre a foto
    (conferido visualmente nas 4 peças, não medido pixel a pixel).
- **Alternativas consideradas:**
  - JS de scroll para o Cinema: descartado — CSS scroll-driven roda fora da
    main thread e não precisa de listener; o fallback estático cobre browsers
    sem suporte.
  - Carrossel da Vitrine com `display: none`/keyframes: descartado —
    `transition` em opacity/transform é interrompível e o `inert` mantém o
    slide inativo fora do Tab.
  - Promover uma variante automaticamente: descartado — a skill `prototype`
    (Fase 6) e o dono exigem a escolha explícita antes de tocar em
    `templates/index.html`/`static/css/styles.css`.
- **Consequências:** as três direções estão prontas para o dono comparar em
  `http://127.0.0.1:5058/prototipos` (`?v=1|2|3`, teclas `1–3`, `←/→`, `R`).
  Produção intacta; `docs/DECISOES.md` (índice + esta ADR), `HANDOFF.md` e as
  skills `acessibilidade`/`review-animations` foram atualizados com os
  aprendizados. Depois da escolha: promover a vencedora (Fase 6) e remover a
  superfície `/prototipos`.
- **Arquivos:** `templates/prototipos/cinema.html`,
  `templates/prototipos/vitrine.html`, `templates/prototipos/harness.html`,
  `static/css/prototipos/cinema.css`, `static/css/prototipos/vitrine.css`,
  `static/css/prototipos/fluxo.css`, `static/js/prototipos/vitrine.js`,
  `.agents/skills/acessibilidade/SKILL.md`,
  `.agents/skills/review-animations/STANDARDS.md`, `docs/DECISOES.md`,
  `HANDOFF.md`

---

## ADR-041 — Camada de movimento extra nas 3 direções (complementa a ADR-040)

- **Data:** 2026-12-16
- **Autor:** mentor (IA), a pedido do dono do projeto
- **Status:** Proposta — camada de movimento implementada e verificada nas 3
  direções; nada foi promovido para produção e aguarda-se a escolha do dono
- **Contexto:** o dono pediu "motions! nos 3" para comparar as direções com
  mais vida antes de escolher. Complementa a ADR-040 sem alterar as regras de
  movimento, os dados (tudo continua vindo de `catalogos`/`session` pelo Jinja)
  nem a produção.
- **Decisão / implementação:**
  - **Comum às 3:** `<span class="{fx,cn,vt}-progress" aria-hidden="true">`
    no fim do `<header>` (2px, ouro, `pointer-events: none`,
    `transform-origin: 0 50%`), animado por CSS puro com
    `animation-timeline: scroll(root block)` dentro de
    `@media (prefers-reduced-motion: no-preference) { @supports
    (animation-timeline: scroll()) { … } }`; `display: none` em reduced-motion
    (e invisível por `scaleX(0)` em navegador sem suporte).
  - **Reveals scroll-driven (`view()`):** mesma cerca
    `no-preference` + `@supports (animation-timeline: view())`; `animation-range:
    entry 0% entry 92%` em cabeçalhos de seção, CTA, copy/foto Maré, passos e
    grid, e `entry 0% entry 60%` na marca do footer (para terminar antes do fim
    da página). Keyframes novos: `fx-rise`/`cn-rise`/`vt-rise` (opacity 0 +
    `translateY(16–20px)` → 0), `fx-card-in` (translateY 24px + rotate ±1.2°
    alternado em `li:nth-child(even)`), `cn-card-in` (translateY 24px + scale
    0.985), `vt-card-in` (translateY 22px + scale 0.985). A animação fica no
    **wrapper/section** (`li`, `.cn-secao-head`, `.fx-cta__inner`…), nunca no
    card clicável (`.fx-card`/`.cn-card`/`.vt-card`), para o `fill: both` não
    sobrescrever o transform de hover; a base CSS continua estática/visível.
  - **Parallax suave:** `.fx-mare__foto img`, `.cn-mare__foto img` e
    `.vt-mare__foto img` derivam `translateY(-4%) → 4%` com `scale(1.09)` em
    `animation-range: cover 0% cover 100%` (só no `img`, separado do wrapper
    que faz o reveal).
  - **Microinteração de hover:** setas/rótulos em `span[aria-hidden="true"]`
    dos CTAs deslocam 3px na direção da ação (↓, → ou ↑ no CTA final) em 180ms
    `--*-ease-out`, somente dentro de `@media (hover: hover) and (pointer:
    fine) and (prefers-reduced-motion: no-preference)`.
  - **Vitrine (entradas e filtro):** `.vt-hero__copy` (`vt-rise` 620ms) e
    `.vt-destaque` (`vt-rise` 700ms + 110ms de atraso) entram ao montar; os 4
    filhos de `.vt-slide__overlay` do slide ativo fazem `vt-slide-txt` (opacity
    0 + translateY 12px → 0, 480ms, atrasos 40/90/140/190ms) a cada troca de
    slide; a imagem do slide ativo faz zoom lento `scale(1 → 1.05)` em 4200ms
    linear e volta a `scale(1)` em 700ms ao desativar (tudo dentro de
    `no-preference`; reduced-motion força `transform: none` e `transition:
    none`). No filtro, `aplicarFiltro(nome, animar)` (chamado com `animar=true`
    nos botões de filtro e na banda Maré) anima cada `.vt-card` visível com
    WAAPI (`opacity 0 + translateY(10px) scale(0.985)` → normal, 320ms
    `cubic-bezier(0.23,1,0.32,1)`, atraso `min(índice, 6) × 24ms`, `fill:
    'backwards'`); as animações ficam em `cardAnims`, são canceladas antes de
    novo filtro, no cleanup e quando reduced-motion é ativado; sob reduced
    motion ou sem `Element.animate` o filtro só troca os `hidden`.
- **Validação (2026-12-16, Chromium headless via `puppeteer-core` contra
  `127.0.0.1:5058`):**
  - **Sem overflow:** `scrollWidth == innerWidth` nas 3 em 1440×900 e 390×844
    (topo e após rolar).
  - **Fluxo:** progresso `scaleX(0)` no topo → `0.43` a ~35% do scroll; `li` do
    grid abaixo da dobra com opacity 0 → 1 ao entrar; parallax da foto Maré
    com `matrix(1.09, …)`; marca do footer opacity 1 no fim da página.
  - **Cinema:** progresso `scaleX(0)` → `0.46` → `1`; `li` opacity 0 → 1 ao
    rolar; foto Maré com parallax; footer opacity 1 no fim; filme (2520px em
    1440) e fallback estático (1118px) intactos.
  - **Vitrine:** copy/destaque com `vt-rise` concluído; 4 filhos do overlay com
    `vt-slide-txt`; imagem ativa em `matrix(1.05, …)`; card do grid opacity 0 →
    1 ao rolar; filtro Maré: 4 animações rodando (delays 0/24/48ms), depois
    opacity 1, transform `none` e 0 animações restantes, status
    "Mostrando 4 peças — Cápsula Maré."; banda Maré foca o filtro `mare` e
    aplica `aria-pressed="true"`; paralaxe da foto Maré ativa.
  - **Hover:** com `(hover: hover)` e `(pointer: fine)` verdadeiros, `hover()`
    nos CTAs primários das 3 move a seta (`translateY(3px)`); regras de hover
    continuam fora de touch/reduced-motion.
  - **Reduced-motion:** 0 animações em `#stage *` nas 3; barras de progresso
    `display: none`; `li` opacity 1 antes e depois de rolar; Cinema estático
    (filme 1118px); imagem do slide da Vitrine `transform: none`; filtro sem
    animação (0 animações, opacity 1); console sem erros/avisos nem HTTP ≥400.
    Reexecutados também `test-fluxo-vitrine.mjs` (estados da Fluxo + foco no
    slide da Vitrine), `test-vitrine.mjs` (auto-avanço, pausa, filtros, banda
    Maré) e `test-cinema.mjs` (início/meio/fim do filme).
  - **Não testado (exige humano):** Firefox/Safari reais (sem
    `animation-timeline` cai na base estática; os keyframes de entrada da
    Vitrine são CSS comum), leitor de tela, zoom 200%, toque real e hover em
    dispositivo híbrido.
- **Alternativas consideradas:**
  - Biblioteca de scroll (GSAP/ScrollTrigger) ou listeners de scroll/IO para
    reveals: descartado — CSS scroll-driven roda fora da main thread, não
    adiciona JS e a base estática já é o fallback.
  - Aplicar o reveal diretamente em `.fx-card`/`.cn-card`/`.vt-card`:
    descartado — `animation-fill-mode: both` manteria o transform final e
    anularia o hover; por isso o alvo é o wrapper `li`/section.
  - Animar o `li` no filtro da Vitrine: descartado — o `li` já tem reveal
    scroll-driven; o WAAPI transiente em `.vt-card` só sobrepõe o hover
    durante os 320ms de entrada e libera o estado final.
- **Consequências:** as três direções agora têm leitura de progresso, entrada
  de conteúdo ao rolar, parallax na faixa Maré e microinterações; a Vitrine
  ganhou entradas no hero/destaque e no filtro. Nada foi promovido; a escolha
  do dono e a Fase 6 seguem iguais à ADR-040.
- **Arquivos:** `templates/prototipos/fluxo.html`,
  `templates/prototipos/cinema.html`, `templates/prototipos/vitrine.html`,
  `static/css/prototipos/fluxo.css`, `static/css/prototipos/cinema.css`,
  `static/css/prototipos/vitrine.css`, `static/js/prototipos/vitrine.js`,
  `.agents/skills/acessibilidade/SKILL.md`,
  `.agents/skills/review-animations/STANDARDS.md`, `docs/DECISOES.md`,
  `HANDOFF.md`

---

## ADR-042 - Coreografia com sentido nas 3 direções (substitui o hero de etiquetas da Fluxo; complementa a ADR-041)

- **Data:** 2026-12-16
- **Autor:** IA (papel Front/Visual) para o time Bloome
- **Status:** Proposta (coreografia nova nas 3; aguardando escolha do dono)
- **Contexto:** a camada da ADR-041 (barra de progresso, reveals, parallax de
  4%) era parecida nas três direções e não ajudava a vender a peça. O dono
  reprovou o palco de etiquetas caindo da Fluxo ("realmente inútil para uma
  loja de acessório") e pediu coreografia com propósito nas três. Esta ADR
  complementa a ADR-040/041 sem reescrevê-las.
- **Decisão:**
  - **Fluxo — vitrine em atos (remove as etiquetas):** saem `.fx-tags`,
    `.fx-racks`, `.fx-slot*`, `.fx-tag*`, `.fx-banner`, o dicionário `icones`
    e toda a WAAPI de queda/gravidade/organização (incluindo a exceção de
    `ease-in` da gravidade e o `mulberry32`). O hero passa a ter uma
    composição editorial com 3 peças reais buscadas por slug em `catalogos`
    (`cordao-coracao`, `colar-sao-bento`, `chocker-estrela-do-mar`; fallback:
    3 primeiras do catálogo 0) com foto, nome e preço vindos do banco, o look
    `look-vermelho.jpg` e um selo "Feito à mão" com os contadores reais das
    duas coleções (12 e 4). Linha do tempo mestra WAAPI de 2s (pausável e com
    replay no botão 44×44 `.fx-play`, `aria-pressed` e rótulo dinâmico
    Pausar/Retomar/Rever): (1) o look abre por `clip-path` e assenta
    (`scale 1.06 → 1`); (2) as 3 peças chegam em cascata com leve giro
    (atrasos 230/350/470ms); (3) o selo entra em 560ms e os contadores sobem
    de 0 aos totais sincronizados ao `currentTime` da animação mestra. O
    marquee deixa de ser loop infinito e vira faixa dirigida pelo scroll
    (`animation-timeline: scroll(root block)`, sem IO). Visual decorativo
    `aria-hidden="true"`; catálogo e links reais seguem abaixo.
  - **Cinema — plano-sequência com cena e camadas:** títulos com máscara
    (`.cn-mask`/`.cn-mask__i`, `overflow: hidden` + `translateY(112% → 0)`):
    o H1 entra em 2 linhas ao carregar (760ms, atrasos 140/250ms) junto com
    script/sub/CTA (620ms, atrasos 60/420/520ms); os títulos de seção
    (Catálogo, Cápsula Maré, Três passos, CTA final) sobem presos ao scroll
    (`view()`, `entry 12% → 58%`, 2ª linha `18% → 66%`). Transição de cena
    palco → catálogo: no fim do filme (`--cn-film`, `contain 78% → 100%`) o
    `.cn-stage` sticky recua (`scale 1 → 0.9`) e vira cartão arredondado
    (`clip-path: inset(0 0 0 0 round 0 → 28px)`) revelando o fundo
    `--cn-cream-2` do filme enquanto o catálogo sobe. Cards das duas grades e
    passos entram em cascata por coluna (`entry 6%/12%/18% → 96%/100%`).
    Destaque em camadas: `.cn-spot__foto` assenta (`scale 1.18 → 1`,
    `contain 55% → 86%`) e `.cn-spot__txt` desliza da direita
    (`translateX(16px) → 0`, `contain 62% → 94%`).
  - **Vitrine — troca teatral, tempo visível e FLIP:** cada slide ativo entra
    por wipe da esquerda para a direita (`vt-wipe`, `clip-path: inset(0 100% 0 0 → 0)`,
    760ms) por cima do anterior, que permanece visível sob o novo e só some
    depois (`transition: opacity 0s linear 760ms`); a foto ativa faz pan/zoom
    lento (`vt-pan`, `scale 1.05 → 1.13` + `translate3d(-1.4% → 1.4%)`,
    4200ms linear); o nome sobe por trás de máscara (`.vt-slide__mask` +
    `vt-mask-up` 620ms, atraso 130ms) e coleção/meta/link seguem em cascata.
    O rotador ganhou barra de tempo `.vt-rotador` abaixo da foto, dirigida
    por uma animação WAAPI linear de 4s que substitui o `setInterval` como
    relógio (pausa/retoma junto com o botão, reinicia em dot/manual, avança
    ao terminar, não avança enquanto o foco está no slide ativo, some e não
    roda em reduced-motion). Filtros com FLIP: mede posições antes, aplica
    `hidden`, e os cards que continuam visíveis deslizam da posição antiga
    para a nova (`translate(dx, dy) → 0`, 420ms); recém-visíveis entram em
    cascata (340ms, atraso `min(i,6)×28ms`); refiltro/cleanup/reduced
    cancelam tudo. Parallax de ponteiro opcional em `(hover: hover) and
    (pointer: fine)` + no-preference: o palco grava `--vt-px/--vt-py` (-1 a 1)
    e a foto ativa desloca `translate` ±1,4% com transição de 260ms.
- **Verificação (2026-12-16, Chromium headless via puppeteer-core, 1440×900 e
  390×844):**
  - **Fluxo:** DOM sem `.fx-tag/.fx-rack/.fx-slot/.fx-banner`; 3 peças reais
    com nomes/preços do banco (Cordão Coração R$ 45,00; Colar São Bento
    R$ 30,00; Chocker Estrela do Mar R$ 30,00) e imagens carregadas; timeline
    `tocando → pausado → tocando → fim` com contadores congelando em pausa
    (8/3) e terminando em 12/4; replay zera e refaz; look final
    `clip-path: inset(0% round 26px)` e `matrix(1,0,0,1,0,0)`; marquee sai de
    `matrix(1,...)` para `translateX(-574px)` ao rolar 40%; reduced-motion
    com 0 animações, contadores 12/4, botão oculto.
  - **Cinema:** H1 com 2 linhas em máscara (`cn-mask-up`, atrasos distintos,
    transform final 0; texto "Feito à mão. Feito pra você."); palco no fim do
    filme: scroll 1150 → `scale(1)`/`inset(0px)`, 1380 → `scale(0.9875)`/
    `round 3.49px`, 1550 → `scale(0.9398)`/`round 16.84px`, 1700 → `scale(0.9)`/
    `round 28px`; títulos de seção com `cn-mask-up` e transforms finais 0;
    cards com `cn-card-in` e opacidade 1 após rolar; footer opacity 1 e
    progresso 1 no fim; reduced-motion: 0 animações, filme estático 1118px,
    `clip-path: none`, `transform: none` no destaque.
  - **Vitrine:** barra de tempo com animação de 4000ms; auto-avanço 0 → 1
    após 4,1s; pausa congela barra (`playState: paused`, t ≈ 1,1s) e slide
    após 4,3s; retomada volta a andar e avança para 2; dot 0 reinicia a barra
    (t ≈ 150ms) e troca o slide; slide ativo com `vt-wipe`, imagem com
    `vt-pan`; no meio do wipe o novo slide cobre da esquerda para a direita
    enquanto o anterior segue visível (sem buraco) e some ao fim; FLIP
    `todas → maré`: 4 animações de 420ms com `translate(0px, 1240.87px) → 0`;
    `maré → todas`: 4 FLIP de volta + 12 entradas em cascata com atrasos
    0/28/56/84/112/140/168ms; refiltro no meio cancela sem sobras e estado
    final `transform: none`, opacidade 1; parallax de ponteiro no canto
    superior direito grava `--vt-px: 0.8`, `--vt-py: -0.6` e
    `translate: -1.12% 0.84%`; reduced-motion: barra `display: none`,
    sem auto-avanço após 4,3s, dot troca instantâneo com 0 animações,
    filtro com 0 animações, imagem `transform: none`.
  - **Comum:** sem overflow horizontal em 1440 e 390 nas 3; 0 animações em
    `#stage *` com reduced-motion (antes e depois de rolar); console limpo e
    sem HTTP ≥ 400; suítes antigas (`test-motion-check`, `test-fluxo-vitrine`,
    `test-vitrine`, `test-cinema`, `test-cinema-end`, `test-a11y`,
    `hover-check`, `footer-check`, `test-fluxo-sticky`) reexecutadas com OK;
    hover das setas continua `translateY(3px)`.
  - **Não testado (exige humano):** Firefox/Safari reais, leitores de tela,
    zoom 200%, toque em aparelho real, hover híbrido e daltonismo.
- **Alternativas consideradas:**
  - Manter as etiquetas da Fluxo só com ajustes de curva/ritmo: descartado —
    o problema era de propósito (não vendia peça), não de execução.
  - Fazer a transição palco → catálogo com `clip-path` na seção inteira do
    catálogo: descartado após teste — como a seção é mais alta que a viewport,
    o corte acontecia fora da tela e o efeito era invisível; a transição foi
    movida para o palco sticky (recuo + cantos arredondados), que aparece.
  - Trocar o `setInterval` da Vitrine por `setTimeout` encadeado: descartado —
    a barra WAAPI já dá o relógio visual e a pausa/retomada exata no mesmo
    objeto; `setInterval` ficou só como fallback sem WAAPI.
  - Animar o `li` do card no FLIP: descartado — o `li` carrega o reveal
    scroll-driven; o FLIP atua no `.vt-card` interno e é cancelado a cada
    refiltro.
- **Consequências:** as três direções passam a ter coreografia própria ligada
  ao produto (vitrine que se monta, filme que vira cartão, vitrine que troca
  de cena e se reorganiza com FLIP). Some a única exceção de `ease-in` do
  projeto. Nada foi promovido; escolha do dono e Fase 6 seguem iguais à
  ADR-040.
- **Arquivos:** `templates/prototipos/fluxo.html`,
  `templates/prototipos/cinema.html`, `templates/prototipos/vitrine.html`,
  `static/css/prototipos/fluxo.css`, `static/css/prototipos/cinema.css`,
  `static/css/prototipos/vitrine.css`, `static/js/prototipos/fluxo.js`,
  `static/js/prototipos/vitrine.js`,
  `.agents/skills/acessibilidade/SKILL.md`,
  `.agents/skills/review-animations/STANDARDS.md`, `docs/DECISOES.md`,
  `HANDOFF.md`

---

## ADR-043 - Home principal (`/`) como comparador: Atual + 3 direções (branch de preview, sem merge na main)

- **Data:** 2026-12-16
- **Autor:** IA (papel Front/Visual) para o time Bloome
- **Status:** Aceita para a branch `preview-visual-conversao` (teste em servidor Render separado; `main` intocada)
- **Contexto:** depois da ADR-042 o dono pediu para "subir no principal" mantendo o modo
  teste (picker embaixo) e acrescentando "Atual" ao lado de Fluxo, Cinema e
  Vitrine. Esclareceu que não quer merge na `main`: quer commit na branch
  `preview-visual-conversao` e vai criar outro servidor no Render usando apenas
  essa branch. A home principal `/` deve ser a página com o picker, abrindo em
  "Atual" (a home de produção de hoje) e permitindo trocar para as 3 versões.
- **Decisão:**
  - `GET /` (`app.py:index`) renderiza `templates/prototipos/harness.html` com
    `inicial="atual"`; o modo teste original continua em `GET /prototipos`
    (`prototipos.py:comparar`) com `inicial="fluxo"` (abre em Fluxo como antes).
  - Nova rota `GET /home-atual` (`app.py:home_atual`) renderiza o
    `templates/index.html` existente com os dados reais (`catalogos`); é a home
    de produção atual, intocada, exibida no comparador.
  - O picker ganhou o item **Atual** em primeiro lugar (Atual, Fluxo, Cinema,
    Vitrine). "Atual" é mostrado num `<iframe id="proto-atual">` em tela cheia
    (`position: fixed; inset: 0`), carregado só quando selecionado
    (`data-src="{{ url_for('home_atual') }}"`), o que isola o CSS/JS de
    produção do CSS das variantes. O iframe tem `title` e, por ser same-origin,
    o harness (a) encaminha as teclas do picker quando o foco está dentro dele,
    (b) reescreve links internos `/` e `/#...` para `/home-atual` (logo, Início,
    CTA) para a navegação não escapar para o comparador e (c) se o iframe cair
    no próprio harness, volta para `/home-atual`.
  - URL: `?v=0` Atual, `?v=1` Fluxo, `?v=2` Cinema, `?v=3` Vitrine — mantém os
    links `?v=1..3` do modo teste. Sem `?v=`, vale o `data-inicial` do picker:
    `/` abre em `?v=0` (Atual) e `/prototipos` abre em `?v=1` (Fluxo).
  - Teclado: `0`–`3` selecionam Atual/Fluxo/Cinema/Vitrine (mantém os atalhos
    `1`–`3` do modo teste); `←/→` alternam na ordem do picker; `R` remonta a
    variante atual (em Atual recarrega o iframe).
  - `GET /produtos` (redirect 301 da ADR-034) passa a apontar para
    `/home-atual#catalogo-bloome`, já que a home real saiu da raiz nesta branch.
  - `templates/prototipos/harness.html` e `static/css/prototipos/picker.css`
    foram ajustados apenas no mínimo do harness (iframe + estado `hidden`); o
    pill do picker continua com o CSS/markup verbatim da skill `prototype`.
    `static/js/prototipos/harness.js` foi reescrito para as 4 opções.
  - **Não tocados:** `templates/index.html`, `templates/produto.html`,
    `static/css/styles.css`, JS de produção e banco.
- **Verificação (2026-12-16, Chromium headless via puppeteer-core, 1440×900 e
  390×844, servidor local reiniciado):**
  - `/`: labels `Atual, Fluxo, Cinema, Vitrine`, único `aria-current`,
    highlight em Atual, URL `/?v=0`, iframe visível carregando `/home-atual`
    com `h1 BLOOME`, 16 cards e 0 imagens quebradas; links dentro do iframe
    reescritos (`logo`, `Início` e CTA → `/home-atual`; CTA com
    `#catalogo-bloome`); clicar no CTA rola o iframe (scrollY 636) e mantém a
    URL em `/home-atual#catalogo-bloome`; clicar Fluxo/Cinema/Vitrine monta as
    variantes e atualiza a URL `/?v=1|2|3`; voltar para Atual mostra o iframe.
  - Teclado no `/`: `1` → Fluxo, `2` → Cinema, `3` → Vitrine, `→` cicla para
    Atual, `0` → Atual; com foco dentro do iframe, `2` troca para Cinema.
  - `/prototipos`: abre em Fluxo (`?v=1`), clicar Atual abre o iframe
    (`?v=0`), `?v=0` e `?v=2` funcionam; `/?v=3` abre direto em Vitrine.
  - Rotas: `/home-atual` 200 (h1 BLOOME), `/sobre` 200, `/produtos` 301 →
    `/home-atual#catalogo-bloome`; console sem erros e sem HTTP ≥ 400 nas telas
    do comparador (o 404 de `/favicon.ico` aparece só em páginas de produção
    sem o `<link rel="icon">` do harness, como já era).
  - Mobile 390: picker com 4 opções mede 295px (x=48, 24px do rodapé), sem
    overflow (`scrollWidth == 390`) em Atual, Fluxo e Cinema.
  - Suítes antigas reexecutadas no `/prototipos`: `test-motion-check`
    (reduced 0 animações nas 3, sem overflow 1440/390, filtro 4 animações e
    estado final limpo), `test-a11y` (teclado 1/2/3 = Fluxo/Cinema/Vitrine,
    foco, reduced), `test-fluxo-vitrine` (pausa/retomada/replay, contadores
    12/4, foco no slide ativo) — OK, console limpo.
  - **Não testado:** Render real (o dono vai criar o serviço apontando para a
    branch), Firefox/Safari reais, leitores de tela, zoom 200%, toque real.
- **Consequências:** o servidor da branch `preview-visual-conversao` pode ser
  aberto pela raiz `/` para comparar Atual + 3 versões; `/prototipos` segue como
  modo teste. A `main` não foi alterada e nenhum merge foi feito. Os testes
  manuais (Firefox/Safari etc.) e a escolha final continuam pendentes; quando
  houver promoção definitiva (Fase 6), `/` deve receber a variante escolhida e
  o comparador/rota `/home-atual` saem (ou ficam se o dono pedir).
- **Arquivos:** `app.py`, `prototipos.py`, `templates/prototipos/harness.html`,
  `static/css/prototipos/picker.css`, `static/js/prototipos/harness.js`,
  `docs/DECISOES.md`, `HANDOFF.md`

---

## ADR-044 - Rodada UAU: hero foto-forward, interação de ponteiro e scroll mais curto (complementa a ADR-042/043)

- **Data:** 2026-12-16
- **Autor:** IA (papel Front/Visual) para o time Bloome
- **Status:** Proposta na branch `preview-visual-conversao` (aguardando escolha do dono)
- **Contexto:** o dono pediu uma rodada "uau" com movimento e interação, fluida e
  sem scroll excessivo, depois de feedbacks de usuários: gostaram de Fluxo e
  Vitrine; "ficou muito texto em cima e era bom uma foto mais visível sem
  scrollar"; fotos grandes/pequenas inconsistentes; a home atual é longa
  demais ("scroll infinito", "doi o dedo"); o Fluxo foi apontado como o
  "melhorzin". A rodada ataca isso nas três: foto dominante na primeira dobra
  (desktop e mobile), menos texto no topo, páginas mais curtas e interação
  com o ponteiro (profundidade/tilt) além dos atos de entrada.
- **Decisão:**
  - **Fluxo (foto grande + parallax em camadas):** hero vira 2 colunas
    (`.fx-hero__texto` à esquerda; `.fx-hero__midia` à direita) e fecha na
    primeira dobra (828px em 1440×900). O look passa a dominar (colunas da
    vitrine 0.8fr/1.2fr; 444×646 em 1440×900) com as 3 peças reais e o selo
    ao lado; título reduzido para `clamp(2.2rem, 4vw, 4.1rem)` e subtítulo
    curto. As animações de entrada (look em `clip-path`, peças em cascata,
    selo e contadores) passam a usar `fill: 'backwards'` em vez de `'both'`,
    liberando o `transform` final para o CSS. Novo parallax de ponteiro
    (só `(hover: hover) and (pointer: fine)` e no-preference): o JS grava
    `--fx-px/--fx-py` no `.fx-visual` e cada camada anda numa profundidade
    (look −10/−8px, peças +7/+10/+5px, selo −5/−4px) com transição de 280ms;
    reset no `pointerleave`, reduced-motion e cleanup. No mobile o `topo` fica
    acima da mídia e o texto abaixo (ordem topo → mídia → copy), com mídia de
    280–316px: em 390×844 a foto inteira aparece até y≈567 e os CTAs até
    y≈693, antes do picker. Hero ganhou glow radial discreto e seções tiveram
    padding reduzido.
  - **Cinema (foto em tela cheia + filme mais curto):** o filme cai de 280vh
    para **200vh** (1800px em 1440; 1688px em 390; docH 6697 → 5744 em 1440),
    tirando o scroll arrastado. O palco agora abre com a foto quase em tela
    cheia — `clip-path: inset(10px round 24px)` no desktop e
    `inset(8px round 18px)` no mobile — e expande até `inset(0)` em
    `contain 0% → 70%`. O título fica **sobreposto à foto** em creme/ouro
    (script e `em` em `--cn-gold`), com gradiente `.cn-photo::after` para
    leitura; o CTA do intro vira creme. Ranges reajustados (intro sai em
    0–32%, destaque entra em 48–74%, camadas 48–78% / 54–86%, palco recua em
    78–100%). Novo parallax de ponteiro na foto (`--cn-px/--cn-py` +
    `translate` ±1,2%, separado do `transform` de zoom/scroll) em
    `static/js/prototipos/cinema.js` (`window.VP.cinema` com cleanup), só em
    hover fino e no-preference. Paddings das seções reduzidos.
  - **Vitrine (destaque maior + tilt/brilho + foto antes dos CTAs no mobile):**
    hero em colunas 0.9fr/1.1fr com destaque até 480px (480×600 em 1440; hero
    fecha em y≈854 na dobra), título `clamp(2.4rem, 4.6vw, 4.4rem)` e
    subtítulo curto. No mobile `.vt-hero__copy { display: contents }` e ordem
    script → título → subtítulo → destaque → CTAs → garantias: em 390×844 o
    destaque (320×400) fica em y≈301–701, visível sem rolar. A entrada do
    hero passou a animar os filhos de `.vt-hero__copy` (funciona com
    `display: contents`). Sobre o paralaxe existente, o palco ganhou tilt 3D
    (`perspective(1100px)`, ±2,5°) e brilho radial que segue o cursor via
    `--vt-hover` no `::after` (z-index 5, `pointer-events: none`), com a foto
    deslocando ±1,8% em `translate`; tudo só em hover fino e no-preference,
    com reset no `pointerleave`/reduced/cleanup. Wipe, pan, máscara, barra de
    tempo e FLIP dos filtros foram mantidos. Paddings das seções reduzidos.
  - Nada em produção foi tocado; comparador `/` e `/prototipos` seguem iguais
    (ADR-043).
- **Verificação (2026-12-16, Chromium headless via puppeteer-core, 1440×900 e
  390×844, cache desligado):**
  - **Fluxo:** hero 828px (72→900), look 444×646 em y 190–836, 3 peças reais
    (Cordão Coração R$ 45,00; Colar São Bento R$ 30,00; Chocker Estrela do
    Mar R$ 30,00) e selo 12/4, contadores finais 12/4, `clip-path` final
    `inset(0% round 26px)`; mouse em (1100,420) grava `--fx-px: 0.528`,
    `--fx-py: -0.159` e transforms `look (-5.28, 1.27)`, `peça (+3.70)`,
    `selo (-2.64)`; ao sair volta a `0`; mobile 390: hero 645px, visual
    251–567, CTA até 693, sem overflow; docH 4675 (era 4867).
  - **Cinema:** filmH 1800 (1440) / 1688 (390); abertura com foto 1440×828 em
    y 72–900, clip `inset(10px round 24px)`, título `rgb(251,248,247)`, `em`
    `rgb(219,210,135)`, gradiente `::after` ativo; mouse grava `--cn-px:
    0.250`, `--cn-py: -0.524`, `translate: -0.3% 0.6288%`; scroll 480:
    clip `inset(3.52px round 8.46px)`, intro opacity 0; scroll 840: clip
    `inset(0px)`, spot opacity 1, palco `scale 0.9667` e `round 9.33px`;
    mobile: foto 390×780, título sobreposto; docH 5744 (era 6697).
  - **Vitrine:** destaque 480×600 em y 124–724, hero 782px (termina em 854),
    barra do rotador rodando e auto-avanço 0→1; mouse em (0.85, 0.2) grava
    `--vt-px: 0.7`, `--vt-py: -0.6`, `--vt-hover: 1`, `transform: matrix3d`
    (tilt), brilho com opacity 1 e gradiente em 79.4% 24.8%, imagem
    `translate: -1.26% 1.08%`; ao sair `--vt-hover: 0` e brilho 0; mobile:
    destaque 320×400 em y 301–701 (antes dos CTAs), sem overflow; docH 4487
    (era 4635).
  - **Reduced-motion:** 0 animações nas 3; Fluxo look `transform: none`;
    Cinema fallback estático (1118px, título tinta `rgb(42,17,24)`);
    Vitrine palco `transform: none`, barra `display: none`, sem auto-avanço
    após 4,3s.
  - **Regressão:** `test-motion-check`, `test-a11y`, `test-fluxo-vitrine`,
    `hover-check`, `footer-check`, `test-cinema-end` e `test-comparador`
    passaram sem erros de console/HTTP; sem overflow 390 nas 3.
  - **Não testado (exige humano):** Firefox/Safari reais, leitores de tela,
    zoom 200%, toque em aparelho real, hover híbrido, Render real.
- **Alternativas consideradas:**
  - Manter o hero em uma coluna com texto em cima e foto embaixo: descartado
    pelo feedback ("muito texto em cima", "foto sem scrollar").
  - Hero com vídeo/imagem em parallax de mouse no mobile: descartado —
    interação de ponteiro fica só em hover fino; no toque a peça aparece
    estática na dobra e o rotador/FLIP continuam.
  - Filme do Cinema ainda mais curto (150vh): descartado — 200vh mantém os
    atos (foto expande → título sai → destaque entra → palco recua) sem
    atropelar; 1800px em 1440 já corta ~30% do scroll do herói.
  - `fill: 'both'` nas entradas da Fluxo: descartado — prendia o `transform`
    final e bloquearia o parallax de ponteiro; `backwards` mantém o estado
    pré-delay e devolve o controle ao CSS.
- **Consequências:** as três ficam com o hero dominado por foto real já na
  primeira dobra, interação de profundidade no mouse e menos rolagem;
  reduced-motion e fallbacks estáticos preservados. Nada promovido; escolha
  do dono e Fase 6 seguem pendentes.
- **Arquivos:** `templates/prototipos/fluxo.html`,
  `templates/prototipos/vitrine.html`, `static/css/prototipos/fluxo.css`,
  `static/css/prototipos/cinema.css`, `static/css/prototipos/vitrine.css`,
  `static/js/prototipos/fluxo.js`, `static/js/prototipos/cinema.js`,
  `static/js/prototipos/vitrine.js`, `docs/DECISOES.md`, `HANDOFF.md`,
  `.agents/skills/acessibilidade/SKILL.md`,
  `.agents/skills/review-animations/STANDARDS.md`

---

## ADR-045 — SDD com GitHub Spec Kit na branch de preview

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita
- **Contexto:** O time quer trabalhar com Spec-Driven Development (SDD) usando
  o GitHub Spec Kit sem sair do OpenCode e sem perder as regras que já valem no
  `AGENTS.md`. O workspace aberto é a pasta pai, que contém 3 repositórios de
  teste; a branch `preview-visual-conversao` foi escolhida como alvo por ter as
  abinhas das direções visuais e ser mais fácil de testar.
- **Decisão:** Instalar Spec Kit CLI 1.5.1 (via `uv`) e inicializar o projeto
  `bloome-visual-conversao` com integração `opencode` e scripts Python
  (`--script py`, pois não há PowerShell 7). A constituição
  `.specify/memory/constitution.md` espelha as regras do `AGENTS.md`. Na pasta
  pai, um `opencode.jsonc` carrega `AGENTS.md` + constituição em toda sessão, e
  comandos `/speckit.*` no workspace pai encaminham para os comandos oficiais do
  repositório.
- **Motivo técnico:** apenas o repositório de preview tem as abinhas das 3
  direções visuais (Fluxo, Cinema, Vitrine) para testar; quando o dono escolher
  a versão final, o fluxo SDD é replicado no repositório `bloome-catalogo`.
  Carregar as regras via `opencode.jsonc` resolve o fato de o OpenCode ler
  `AGENTS.md` de pasta superior e só descobrir `AGENTS.md` de subpasta ao
  explorar arquivos.
- **Alternativas consideradas:**
  - Inicializar direto no `bloome-catalogo-main` — descartado por ora: o alvo
    de teste atual é a branch de preview.
  - Abrir o OpenCode dentro do repositório de preview — descartado: o time
    quer continuar no workspace pai com os 3 projetos visíveis.
  - Copiar as regras do `AGENTS.md` para dentro da constituição sem
    referência — descartado: a constituição referencia o `AGENTS.md` como fonte
    operacional para evitar divergência.
- **Consequências:** o repositório ganha `.specify/`, `.opencode/commands/` e
  `.ignore` (últimas linhas do `.ignore` mantêm visíveis os arquivos ocultos
  do Spec Kit ao Glob do OpenCode). A pasta pai ganha `opencode.jsonc`,
  `.opencode/commands/` (atalhos `/speckit.*`) e continua fora de git. Nada é
  promovido para a `main` nem para `bloome-catalogo` sem escolha da versão
  final.
- **Arquivos:** `.specify/memory/constitution.md`,
  `.specify/*`, `.opencode/commands/speckit.*.md`, `.ignore`,
  `docs/DECISOES.md`; na pasta pai: `opencode.jsonc`,
  `.opencode/commands/speckit.*.md`

---

## ADR-046 — Formato fixo nas respostas da IA: Guia SDD no topo e próximo passo no fim

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita
- **Contexto:** O guia SDD enviado à equipe estava em formato de tabela densa e
  não ficava visível durante o trabalho. O time pediu que o passo a passo fique
  fixado no início de toda mensagem da IA (para sempre saber onde estamos) e
  que toda resposta termine sugerindo o próximo passo com explicação simples do
  porquê (ex.: "vamos para o analyze porque ele confere se spec, plano e
  tarefas combinam").
- **Decisão:** A constituição (versão 1.0.0 → 1.1.0) ganha o princípio VI
  (NÃO NEGOCIÁVEL): toda resposta da IA abre com a linha fixa do Guia SDD
  (✅ feito · ▶️ atual · ⬜ pendente) e fecha com "➡️ Próximo passo:
  `/speckit.<comando>` — o que faz, com analogia — porque (motivo)". A seção
  "Guia SDD (passo a passo simplificado)" na constituição reúne a trilha
  revisada em linguagem simples.
- **Motivo técnico:** a linha fixa no topo funciona como um "GPS" (mostra onde
  estamos e o que falta); a sugestão no rodapé reduz a dúvida do time sobre o
  próximo comando e o motivo de rodá-lo. Fica na constituição porque ela é
  carregada automaticamente pelo OpenCode em toda sessão via `opencode.jsonc`.
- **Alternativas consideradas:**
  - Colocar a regra só no `AGENTS.md` — descartado: o time pediu na
    constituição e ela também é carregada em toda sessão.
  - Colar a tabela completa do guia em toda mensagem — descartado: gasta
    contexto e polui a conversa; a linha compacta do Guia SDD no topo cumpre o
    papel e a versão completa fica na constituição.
  - Deixar a sugestão do próximo passo só quando o time perguntar — descartado:
    o pedido é que seja sempre.
- **Consequências:** toda mensagem da IA na branch de preview passa a abrir com
  a trilha SDD e fechar com o próximo passo explicado. A constituição vai a
  1.1.0 (mudança MINOR: nova regra, sem quebrar princípio existente).
- **Arquivos:** `.specify/memory/constitution.md`, `docs/DECISOES.md`

---

## ADR-047 — Skills do preview visíveis no workspace pai

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita
- **Contexto:** O OpenCode está aberto na pasta pai do workspace, mas as skills
  de design/animação/acessibilidade do projeto de preview ficam em
  `bloome-visual-conversao/.agents/skills/`. O OpenCode descobre skills na
  pasta atual e nas pastas acima (ancestrais), não em subpastas; ao limpar a
  conversa, essas skills não apareceriam automaticamente.
- **Decisão:** Adicionar `"skills": ["bloome-visual-conversao/.agents/skills"]`
  no `opencode.jsonc` da pasta pai (caminho relativo ao diretório ativo do
  OpenCode).
- **Motivo técnico:** a lista explícita de `skills` no config é a forma
  suportada de apontar um diretório fora da árvore de ancestrais; evita copiar
  ou duplicar as 23 skills dentro da pasta pai.
- **Alternativas consideradas:**
  - Abrir o OpenCode dentro do repositório de preview — descartado: o time
    quer continuar no workspace pai com os 3 projetos.
  - Copiar `.agents/skills` para a raiz — descartado: duplicaria arquivos e
    perderia a fonte única no repositório.
- **Consequências:** as skills do preview passam a ser oferecidas na sessão
  aberta na pasta pai; ao migrar para o `bloome-catalogo`, aponte a entrada
  para o diretório de skills do novo repositório.
- **Arquivos:** `opencode.jsonc` (pasta pai), `docs/DECISOES.md`

---

## ADR-048 — Subagente `auditor-wcag` portado para o OpenCode

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita
- **Contexto:** O agente `auditor-wcag` existia só em
  `.claude/agents/auditor-wcag.md` (formato Claude Code, com `tools: Read, Grep,
  Glob` e `model: sonnet`). O OpenCode descobre subagentes em `.opencode/agents/`
  (na pasta atual ou acima), não em `.claude/agents/`, e está aberto na pasta
  pai; então o agente não estava disponível nesta sessão.
- **Decisão:** Criar `.opencode/agents/auditor-wcag.md` na pasta pai em formato
  OpenCode: `mode: subagent`, permissões negando `edit` e `shell` (somente
  leitura), sem `model` fixo (herda o da sessão). O corpo é o mesmo do agente
  original, com os caminhos ajustados para `bloome-visual-conversao/` e a
  referência ao checklist virando a skill `acessibilidade`.
- **Motivo técnico:** o conteúdo do agente é o mesmo do catálogo (arquivos
  idênticos nos dois repos); só faltava o OpenCode enxergá-lo. Negar `edit` e
  `shell` preserva o papel de auditor que não escreve código.
- **Alternativas consideradas:**
  - Copiar `.claude/agents/auditor-wcag.md` sem mudar nada — descartado:
    `model: sonnet` não é `provider/model` válido no OpenCode e `tools:` é
    campo legado do V1.
  - Deixar o agente só no `.claude/agents/` — descartado: não fica disponível
    no OpenCode aberto na pasta pai.
- **Consequências:** o subagente `auditor-wcag` pode ser chamado na sessão
  aberta na pasta pai; o original em `.claude/agents/` continua intacto nos
  dois repositórios. Não testei o carregamento até abrir nova sessão/reload.
- **Arquivos:** `.opencode/agents/auditor-wcag.md` (pasta pai),
  `docs/DECISOES.md`

---

## ADR-049 — Skills externas no workspace pai via `npx skills`

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita
- **Contexto:** O dono pediu instalar skills de terceiros no OpenCode aberto
  na pasta pai (`bloome-catalogo-main`): `frontend-design` (Anthropic),
  `web-design-guidelines` (Vercel), `agent-browser` (Vercel) e o pacote
  HyperFrames (`heygen-com/hyperframes`).
- **Decisão:** Instalar com `npx -y skills@latest add ... -a opencode -y
  --copy --no-gitignore`, na pasta pai, em `.agents/skills/`. Ficaram 11
  skills registradas em `skills-lock.json`: `frontend-design`,
  `agent-browser`, `web-design-guidelines`, `hyperframes`,
  `hyperframes-cli`, `hyperframes-registry`, `figma`, `media-use`,
  `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`.
- **Motivo técnico:** o OpenCode só descobre skills na pasta atual ou acima;
  a pasta pai é o workspace real da sessão. O lockfile registra origem e hash
  de cada skill, permitindo reinstalar com `npx skills install`.
- **Alternativas consideradas:**
  - `style-sampling` — descartada: o diretório veio sem `SKILL.md` (skill
    paga/Pro no HyperFrames); foi removido o diretório vazio.
  - `mattpocock/skills` — ainda não instalado: são 40 skills; aguardando o
    dono escolher entre todas ou um subconjunto.
- **Consequências:** as 11 skills ficam disponíveis em novas sessões abertas
  na pasta pai; `skills-lock.json` e `.agents/skills/` não são versionados
  (a pasta pai não é repositório git). Na migração para o `bloome-catalogo`,
  repetir a instalação no novo repositório.
- **Arquivos:** `.agents/skills/` e `skills-lock.json` (pasta pai),
  `docs/DECISOES.md`. *(Não testado o carregamento em sessão nova; as 11 já
  apareceram na lista de skills desta sessão.)*

---

## ADR-050 — Do `mattpocock/skills`, instalar `grill-me` + `grilling`

- **Data:** 2026-12-18
- **Autor:** Equipe Bloome (decisão) · IA Mentor (registro)
- **Status:** Aceita — complementa a ADR-049 (que deixava o `mattpocock/skills`
  pendente)
- **Contexto:** O dono pediu a skill `grill-me` do repositório
  `mattpocock/skills` (link `tree/main/grill-me`). Ao instalar, o
  `SKILL.md` dela só diz "Call the Skill tool with `grilling`" — ou seja, ela
  é um atalho para a skill `grilling` (em `skills/productivity/grilling`), que
  não estava instalada.
- **Decisão:** Instalar `grill-me` e a dependência `grilling` via
  `npx -y skills@latest add mattpocock/skills --skill <nome> -a opencode -y
  --copy --no-gitignore`. Total no workspace pai: 13 skills registradas em
  `skills-lock.json` (11 anteriores + 2). As outras 37 do repositório
  continuam não instaladas.
- **Motivo técnico:** sem `grilling`, a `grill-me` não teria o que chamar e
  ficaria quebrada; instalar as duas mantém o atalho funcional. O
  `disable-model-invocation: true` na `grill-me` faz ela ser disparada pelo
  usuário (não por invocação automática do modelo).
- **Alternativas consideradas:**
  - Instalar só `grill-me` — descartado: ficaria apontando para skill
    inexistente.
  - Instalar as 39 do `mattpocock/skills` — descartado: o dono pediu só uma.
- **Consequências:** `grilling` aparece na lista de skills da sessão;
  `grill-me` fica como atalho de invocação do usuário. Não testei o uso em
  sessão nova.
- **Arquivos:** `.agents/skills/grill-me/`, `.agents/skills/grilling/` e
  `skills-lock.json` (pasta pai), `docs/DECISOES.md`

---

## Escalabilidade deste arquivo

Um arquivo só é melhor enquanto ele é pequeno: busca rápida e `git diff` legível.

- **Até ~50 ADRs (ou ~2.000 linhas):** manter tudo aqui.
- **Acima disso:** criar a pasta `decisoes/` com um arquivo por ADR
  (`decisoes/ADR-001-stack-flask.md`) e deixar este `DECISOES.md` apenas como
  índice. Os **IDs nunca mudam** na migração.
- **Nunca renumere** uma ADR: o número é a identidade dela no histórico.

## Como ver o que mudou

- `git log -p DECISOES.md` — todas as alterações, com data e autor do commit.
- `git diff DECISOES.md` — o que ainda não foi commitado.
- Cada entrada tem **ID + data**; o índice funciona como linha do tempo.
