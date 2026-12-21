# Sprint atual — Plano 5: Estaduais, arrecadação e integridade tributária

**Branch:** `plano-5` · **Ambiente:** PC local · **Plano:** [tarefas 1 a 19](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md).

A branch parte de `725db03` de `codex/orbita`, mantendo o layout e todo o trabalho da Órbita. O Plano 4 está fechado e integrado à main em `5863d01`. A Tarefa 1 do Plano 5 foi integrada por fast-forward à main e enviada ao GitHub (`0c57284` em ambas as branches). Histórico preservado em [Plano 4](SPRINT_PLANO_4.md) e [Órbita](SPRINT_ORBITA.md). O [prompt do usuário](../PROMPT_PLANO_5.md) foi lido integralmente e incorporado às tarefas.

## Tarefas

| # | Tarefa | Estado | Agente / data |
|---|---|---|---|
| 1 | Abertura, inventário e orçamento | validado | Codex, 21/12/2026 |
| 2 | TIPI e IPI | validado | Codex, 21/12/2026 |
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

Tarefa 3 — ICMS interestadual e parâmetros para DIFAL. Usar os atos do Senado obtidos na Tarefa 1, conferir as regras, datas e exceções de cada operação e estruturar a consulta conforme o plano, sem cálculo de tributos. Desenvolvimento e testes locais.

## Pendências preservadas

- Cobertura atual de 1.125 ausências (453 Plano 1, 662 Plano 2, 10 Plano 4), após recuperar 43 destinos TIPI da base inicial de 1.168. Nenhuma exclusão aprovada. A Tarefa 15 revê fontes e pendências dos quatro planos; Tarefa 18 amplia a verificação.
- DIRBI vazia. TIPI até novembro de 2026 importada; edição 2027 ainda não disponibilizada pela RFB e alíquota de inventário `3.256` sem comprovação oficial. RJ cBenef e demais pendências antes registradas nos [Planos 1](SPRINT_PLANO_1.md), [2](SPRINT_PLANO_2.md), [3](SPRINT_PLANO_3.md) e [4](SPRINT_PLANO_4.md).
- A auditoria da Órbita identifica ausência da camada estadual, alíquotas nominais de IBS/CBS, IS exibido apenas por contagem, vínculos e contexto do código central. Tarefas 2 a 17 incorporam os dados e funcionalidades. A apresentação visual será refinada depois por outro agente.
- Em 21/12/2026 o usuário aprovou até 95.000 arquivos, fichas estáticas e relações volumosas agrupadas. Build real atual com 89.327 arquivos (margem de 5.673), busca 2.000. Nenhum deploy Cloudflare, CI desativada e prévia privada preservada.

## Registro de sessões

### 21/12/2026 — Codex — Tarefa 1

- Abertura da branch a partir da Órbita, leitura integral do prompt, planejamento, reconhecimento inicial e atualização do orçamento.
- `git merge-base --is-ancestor main HEAD` → exit 0; nova branch `plano-5` criada a partir de `725db03`, Órbita preservada. O Plano 5 contempla 19 tarefas, incluindo os complementos e a matriz de relações de todos os itens do prompt.
- Reconhecimento local: 86.673 HTMLs, 89.231 arquivos, busca 2.000. Usuário aprovou 95.000, mantendo fichas estáticas e relações agrupadas. TDD do orçamento: teste falhou (90.000), atualizado para 95.000, sete testes de orçamento passaram.
- Baixados TIPI PDF/DOCX (124 tabelas, 17.203 linhas XML no DOCX), DARF SIEF JSON (1.131 registros), atos do Senado 22/1989, 13/2012, 61/2026, LC 214 atualizada, índices CONFAZ ST/MVA e GNRE, LC 123 consolidada da Câmara. Planalto ECONNRESET e DOU CGSN 196 retornou CAPTCHA; alternativas documentadas. Nenhum valor fiscal importado nesta tarefa. URLs e hashes em `saida/tarefa1-plano5/fontes/reconhecimento.json`; [ficha de reconhecimento](fontes/reconhecimento-plano-5.md).
- `pnpm test` → 63 arquivos, 264 testes passaram. `pnpm verificar` e tsc do site → exit 0. `pnpm cobertura` → exit 1 esperado pelas 1.168 ausências anteriores. `pnpm orcamentos` → exit 0 na amostra de 95 rotas, 89.231 arquivos e 2.000 de busca. Build existente reaproveitado, código visual e dados intactos.
- Atualizados AGENTS, INDEX, SITE, FONTES, BUSCA-DE-FONTES, spec, plano, ficha de reconhecimento e sprint. Históricos da Órbita e Plano 4 arquivados. Próximo passo: Tarefa 2.

### 21/12/2026 — Codex — Tarefa 2

- Tarefa 1 integrada a `main` pelo commit `0c57284` e enviada atomicamente ao GitHub em `main` e `plano-5`. GitHub Actions conferido desativado. Tarefa 2 desenvolvida em `plano-5` no PC.
- TDD do extrator TIPI (falha inicial por módulo ausente, depois testes verdes). Importação oficial do DOCX em pasta de validação e em `dados/` após conferência. `pnpm importar --fonte rfb-tipi --forcar --local --dados saida/tarefa2-plano5/corrigido/dados` → 11.103 linhas TIPI e 122 registros de notas/condições, sem rejeições. Repetição → sem mudança.
- `python ferramentas/conferir-tipi.py saida/tarefa1-plano5/fontes/tipi.pdf --saida saida/tarefa2-plano5/conferencia-pdf-final.json` → 11.103 chaves, zero divergências de alíquota/descrição, zero extras. Todos os 10.516 NCM vigentes correspondem; 587 EX, 832 NT, 6.400 linhas zero, 46 alíquotas. Confrontados os dois decretos recentes com 51 datas iniciais e as três NC com intervalos. O PDF no endereço alternativo da Receita retorna o mesmo hash. Edição 2027 e confirmação individual das vigências restantes aguardam fonte oficial.
- 43 dos 44 destinos de alíquotas do inventário correspondem à fonte, `3.256` permanece pendente; `6.75`, `9.78`, `15.6` adicionais. Layout Órbita e distinção TEC/II aplicado preservados.
- `pnpm base --saida saida/tarefa2-plano5/indagatrix-final.sqlite` → exit 0. `pnpm test` → 64 arquivos e 267 testes passaram. `pnpm verificar` e `pnpm --filter @indagatrix/site exec tsc --noEmit` → exit 0. Build real Astro API (10 workers), saída separada `saida/tarefa2-plano5/dist-final` → 86.769 páginas em 7min18s, exit 0.
- `node saida/tarefa2-plano5/conferir-html.mjs` → 10.516 fichas NCM, 587 EX, 95 páginas TIPI (46 alíquotas) sem erros, máximo 1.012 nós e 9.940 bytes gzip nas listagens. Conferência independente com os dados SQLite; relatório em `saida/tarefa2-plano5/conferencia-html.json`. Edge local conferiu cinco rotas reais em 390 e 1.366 px, inclusive NT, EX, paginação e IPI/TEC/II aplicado, sem overflow e com duas análises axe sem violações.
- `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 141 testes passaram, incluindo a nova regressão de IPI/EX e fonte da alíquota. `pnpm cobertura --dist saida/tarefa2-plano5/dist-final` → exit 1 esperado (1.125 pendências, redução de 43). `pnpm orcamentos --dist saida/tarefa2-plano5/dist-final` → exit 0, 89.327 arquivos, 2.000 de busca e 95 rotas amostradas.
- Documentação atualizada em FONTES, DADOS, BUSCA-DE-FONTES, SITE, INDEX, ERROS_E_CORRECOES, plano, ficha TIPI e sprint. Tarefa 2 validada localmente; Tarefa 3 é o próximo passo.

## Recomendações

- Acompanhar a margem de arquivos conforme as partições de dados estaduais cresçam. A compactação de HTML dos documentos fiscais e o refinamento visual ficam para a etapa própria.
