# Constituição do Projeto Bloome

> Este é o "manual da casa" que o Spec Kit consulta em todo `/speckit.specify`,
> `/speckit.plan`, `/speckit.tasks` e `/speckit.implement`.
> Nasceu copiando as regras que já valiam no `AGENTS.md` do projeto — nada novo
> foi inventado. O `AGENTS.md` continua sendo a fonte operacional; em caso de
> dúvida, vale a regra mais restritiva dos dois.

## Princípios Fundamentais

### I. Dinheiro só no backend (NÃO NEGOCIÁVEL)

Todo cálculo de dinheiro mora no backend (Python/Flask), nunca no JavaScript.
O frontend só exibe valores já calculados no servidor.

### II. Acessibilidade WCAG 2.1 AA (NÃO NEGOCIÁVEL)

Toda página e componente novo deve manter:

- `lang="pt-BR"` e HTML semântico;
- um único `h1` por página;
- `alt` descritivo em imagens;
- `:focus-visible` visível;
- contraste mínimo de 4,5:1.

### III. Segredos e configuração

Segredos vivem só no `.env` (`SECRET_KEY`, `DATABASE_URL`). O `.env` fica no
`.gitignore` e nunca é versionado; o `.env.example` documenta as variáveis.

### IV. Preservar a stack e o que já funciona

- **Backend:** Python 3.11+ + Flask 3; Jinja renderizado só pelo Flask (nunca
  abrir `templates/*.html` direto no navegador).
- **Banco:** PostgreSQL (Supabase na nuvem ou PostgreSQL local — os SQLs de
  `db/` são PostgreSQL puro e rodam nos dois), com `psycopg` 3 e SQL puro.
- **Frontend:** HTML, CSS e JavaScript vanilla em `static/js/`.
- **Deploy:** serviço WSGI (Render/Railway); conexão via `DATABASE_URL`.
- **Não reescrever `styles.css` inteiro** — são ~1575 linhas com acessibilidade
  validada; alterar só trechos combinados.
- **Página nova:** `{% extends "base.html" %}` + `title`, `description`,
  `content`.
- **Proibido `print()` de debug** em código final.

### V. Processo, ensino e histórico

- Interface, documentação e respostas em português (pt-BR).
- A IA escreve o código completo e explica **linha a linha** (o quê, por quê e
  como funciona, principalmente a lógica HTTP), com analogia simples para cada
  termo técnico; um passo de cada vez; o time revisa e aprova antes do próximo
  passo.
- Antes de alterar produto, pedido, pagamento, entrega, estoque ou banco, ler
  `docs/VALIDACAO-REGRAS.md` (fonte da verdade das regras de negócio).
- Toda decisão sobre banco, autenticação, estrutura ou processo vira uma **ADR**
  no `docs/DECISOES.md`, com data, autor e motivo técnico. O arquivo é
  **append-only**: nunca apagar nem reescrever uma entrada; decisão que muda
  ganha nova ADR e a antiga vira "Substituída por ADR-00X".
- **Commits sem atribuição de IA:** nunca incluir `Co-Authored-By` nem e-mails
  `@anthropic.com`; autor e committer são sempre pessoas do time.
- **Não faça sem pedir:** mudanças grandes (mais de 1 arquivo, tocar em
  banco/auth/estrutura ou passar de ~20 linhas) exigem plano aprovado antes.
  Antes de sobrescrever arquivo, commit no git ou cópia `.bak`.
- Economia de contexto: respostas enxutas, citar `arquivo:linha`, usar
  Grep/Glob antes de ler arquivos grandes (`DECISOES.md` etc.).

### VI. Formato das respostas da IA (NÃO NEGOCIÁVEL)

- **Toda resposta começa com a linha fixa do Guia SDD**, marcando ✅ no que já
  foi feito, ▶️ no passo atual e ⬜ no que falta. Exemplo (copie e adapte os
  marcadores):

  > 🧭 **Guia SDD:** ✅ constitution (as regras da casa) · ▶️ specify (o quê/por quê) · ⬜ clarify (tira dúvidas) · ⬜ plan (como técnico) · ⬜ tasks (lista de afazeres) · ⬜ analyze (confere tudo) · ⬜ implement (mexe no código) · ⬜ converge (revisão final)

- **Toda resposta termina com uma sugestão do próximo passo e o porquê**, em
  linguagem simples, no formato:

  > ➡️ **Próximo passo:** `/speckit.<comando>` — o que ele faz, com analogia — **porque** (motivo).

  Fora do fluxo SDD, sugira a próxima ação concreta e explique o porquê do
  mesmo jeito. Se não houver próximo passo, diga "Nenhum passo pendente" e o
  que fazer quando quiser seguir.

## Guia SDD (passo a passo simplificado)

A trilha é: **constitution → specify → clarify → plan → tasks → analyze → implement → converge**.
Um passo por vez, com revisão e ok do time antes do próximo.

1. **`/speckit.constitution`** — as regras da casa (o manual). Já feito; só
   muda com ADR novo no `docs/DECISOES.md`.
2. **`/speckit.specify <pedido>`** — o quê e por quê: resultado esperado,
   critérios de aceite e o que não pode mudar (sem código). Gera
   `specs/NNN-nome/spec.md`.
3. **`/speckit.clarify`** — a IA entrevista você: pergunta o que ficou ambíguo
   e completa a spec (opcional, recomendado).
4. **`/speckit.plan <restrições>`** — o modo de preparo técnico: stack,
   arquivos e limites (ex.: Flask + JS vanilla em `static/js/`, sem reescrever
   `styles.css` inteiro). Gera `plan.md`, `research.md`, `data-model.md`,
   `quickstart.md` e `contracts/`.
5. **`/speckit.tasks`** — a lista de afazeres numerada. Gera `tasks.md`.
6. **`/speckit.analyze`** — a revisão de coerência: confere se spec, plano e
   tarefas combinam com a constituição; só relatório (opcional).
7. **`/speckit.checklist`** — checklist de qualidade para validar requisitos
   (opcional).
8. **`/speckit.implement`** — mãos na massa: executa as tarefas e mexe no
   código.
9. **`/speckit.converge`** — revisão final: compara código × spec e aponta o
   que falta; se adicionar tarefas, repete `implement` → `converge` até fechar
   (`Converged`).

## Restrições Adicionais de Stack e Segurança

- **Banco:** `DATABASE_URL` no `.env`. Nesta branch de preview, a porta é 5432
  (no Supabase, o pooler também usa 5432).
- **Como rodar localmente:** `python app.py` → http://127.0.0.1:5000.
- **Escopo desta branch (`preview-visual-conversao`):** repositório de teste das
  direções visuais da home; nada é promovido para a `main` sem a escolha da
  versão final pelo dono (ver ADR-043/ADR-044). Quando a versão final for
  escolhida, o trabalho é migrado para o repositório `bloome-catalogo`.

## Fluxo de Desenvolvimento e Qualidade

- Este repositório usa **Spec-Driven Development (SDD)** via GitHub Spec Kit
  (integração `opencode`): constituição → especificação → plano → tarefas →
  implementação → convergência.
- Qualquer plano ou tarefa gerada pelo Spec Kit deve respeitar os princípios
  acima; violações não justificadas são erro de gate no `/speckit.plan`.
- Testes e validações seguem o que já existe no repositório; não inventar
  comandos de teste que não existam. Se algo não foi testado, dizer "não testei".

## Governança

- Esta constituição vale para todos os artefatos SDD em `.specify/` e
  `specs/`. Em conflito, ela e o `AGENTS.md` prevalecem sobre os templates
  padrão do Spec Kit.
- Emendas exigem nova ADR no `docs/DECISOES.md` e atualização desta
  constituição com incremento de versão (semântica: MAJOR quebra de princípio,
  MINOR novo princípio/regra, PATCH ajuste de texto).
- O `AGENTS.md` e o `.specify/memory/constitution.md` são carregados juntos
  pelo OpenCode via `opencode.jsonc` na pasta pai do workspace.

**Versão**: 1.1.0 | **Ratificada em**: 2026-12-18 | **Última Alteração**: 2026-12-18
