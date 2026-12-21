# Sprint atual — Plano 5: Estaduais, arrecadação e integridade tributária

**Branch:** `plano-5` · **Ambiente:** PC local · **Plano:** [tarefas 1 a 19](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md).

A branch parte de `725db03` de `codex/orbita`, mantendo o layout e todo o trabalho da Órbita. O Plano 4 está fechado e integrado à main em `5863d01`. Histórico preservado em [Plano 4](SPRINT_PLANO_4.md) e [Órbita](SPRINT_ORBITA.md). O [prompt do usuário](../PROMPT_PLANO_5.md) foi lido integralmente e incorporado às tarefas.

## Tarefas

| # | Tarefa | Estado | Agente / data |
|---|---|---|---|
| 1 | Abertura, inventário e orçamento | validado | Codex, 21/12/2026 |
| 2 | TIPI e IPI | pendente | — |
| 3 | ICMS interestadual e parâmetros DIFAL | pendente | — |
| 4 | ICMS interno Norte e Centro-Oeste | pendente | — |
| 5 | ICMS interno Nordeste | pendente | — |
| 6 | ICMS interno Sudeste e Sul | pendente | — |
| 7 | FCP e benefícios estaduais | pendente | — |
| 8 | ICMS-ST: Convênio, segmentos e protocolos | pendente | — |
| 9 | ICMS-ST/MVA por UF | pendente | — |
| 10 | Modelos manuais e conferência ST/MVA | pendente | — |
| 11 | GNRE | pendente | — |
| 12 | DARF | pendente | — |
| 13 | Simples Nacional e ICMS do Simples nas UFs | pendente | — |
| 14 | IBS/CBS: alíquotas, transição e integridade | pendente | — |
| 15 | IS nas fichas e pendências anteriores | pendente | — |
| 16 | Relações bidirecionais e consultas para Órbita | pendente | — |
| 17 | Catálogo, fichas, busca e SEO | pendente | — |
| 18 | Cobertura, acessibilidade e orçamentos | pendente | — |
| 19 | Fechamento local e revisão independente | pendente | — |

## Próximo passo

Tarefa 2 — TIPI e IPI, com os arquivos DOCX e PDF oficiais localizados e baixados em `saida/tarefa1-plano5/fontes/`. Começar pelo plano detalhado e pelo [reconhecimento](fontes/reconhecimento-plano-5.md), extrair tabelas, conferir PDF, atos e vigências antes da importação.

## Pendências preservadas

- Cobertura inicial de 1.168 ausências (496 Plano 1, 662 Plano 2, 10 Plano 4), sem exclusões aprovadas. A Tarefa 15 revê fontes e pendências dos quatro planos; Tarefa 18 amplia a verificação.
- TIPI e DIRBI vazias. RJ cBenef e demais pendências antes registradas nos [Planos 1](SPRINT_PLANO_1.md), [2](SPRINT_PLANO_2.md), [3](SPRINT_PLANO_3.md) e [4](SPRINT_PLANO_4.md).
- A auditoria da Órbita identifica ausência da camada estadual, alíquotas nominais de IBS/CBS, IS exibido apenas por contagem, vínculos e contexto do código central. Tarefas 2 a 17 incorporam os dados e funcionalidades. A apresentação visual será refinada depois por outro agente.
- Em 21/12/2026 o usuário aprovou até 95.000 arquivos, fichas estáticas e relações volumosas agrupadas. Base real de 89.231, busca 2.000. Nenhum deploy Cloudflare, CI desativada e prévia privada preservada.

## Registro de sessões

### 21/12/2026 — Codex — Tarefa 1

- Abertura da branch a partir da Órbita, leitura integral do prompt, planejamento, reconhecimento inicial e atualização do orçamento.
- `git merge-base --is-ancestor main HEAD` → exit 0; nova branch `plano-5` criada a partir de `725db03`, Órbita preservada. O Plano 5 contempla 19 tarefas, incluindo os complementos e a matriz de relações de todos os itens do prompt.
- Reconhecimento local: 86.673 HTMLs, 89.231 arquivos, busca 2.000. Usuário aprovou 95.000, mantendo fichas estáticas e relações agrupadas. TDD do orçamento: teste falhou (90.000), atualizado para 95.000, sete testes de orçamento passaram.
- Baixados TIPI PDF/DOCX (124 tabelas, 17.203 linhas XML no DOCX), DARF SIEF JSON (1.131 registros), atos do Senado 22/1989, 13/2012, 61/2026, LC 214 atualizada, índices CONFAZ ST/MVA e GNRE, LC 123 consolidada da Câmara. Planalto ECONNRESET e DOU CGSN 196 retornou CAPTCHA; alternativas documentadas. Nenhum valor fiscal importado nesta tarefa. URLs e hashes em `saida/tarefa1-plano5/fontes/reconhecimento.json`; [ficha de reconhecimento](fontes/reconhecimento-plano-5.md).
- `pnpm test` → 63 arquivos, 264 testes passaram. `pnpm verificar` e tsc do site → exit 0. `pnpm cobertura` → exit 1 esperado pelas 1.168 ausências anteriores. `pnpm orcamentos` → exit 0 na amostra de 95 rotas, 89.231 arquivos e 2.000 de busca. Build existente reaproveitado, código visual e dados intactos.
- Atualizados AGENTS, INDEX, SITE, FONTES, BUSCA-DE-FONTES, spec, plano, ficha de reconhecimento e sprint. Históricos da Órbita e Plano 4 arquivados. Próximo passo: Tarefa 2.

## Recomendações

- Acompanhar a margem de arquivos conforme as partições de dados estaduais cresçam. A compactação de HTML dos documentos fiscais e o refinamento visual ficam para a etapa própria.
