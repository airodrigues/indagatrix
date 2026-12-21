# Sprint atual — Plano 5: Estaduais, arrecadação e integridade tributária

**Branch:** `plano-5` · **Ambiente:** PC local · **Plano:** [tarefas 1 a 19](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md).

A branch parte de `725db03` de `codex/orbita`, mantendo o layout e todo o trabalho da Órbita. O Plano 4 está fechado e integrado à main em `5863d01`. As Tarefas 1 a 8 do Plano 5 foram integradas por fast-forward à main e enviadas ao GitHub (`d639225` em ambas as branches antes da Tarefa 9). Histórico preservado em [Plano 4](SPRINT_PLANO_4.md) e [Órbita](SPRINT_ORBITA.md). O [prompt do usuário](../PROMPT_PLANO_5.md) foi lido integralmente e incorporado às tarefas.

## Tarefas

| # | Tarefa | Estado | Agente / data |
|---|---|---|---|
| 1 | Abertura, inventário e orçamento | validado | Codex, 21/12/2026 |
| 2 | TIPI e IPI | validado | Codex, 21/12/2026 |
| 3 | ICMS interestadual e parâmetros DIFAL | validado | Codex, 21/12/2026 |
| 4 | ICMS interno Norte e Centro-Oeste | testado (modal validada, cobertura específica parcial) | Codex, 21/12/2026 |
| 5 | ICMS interno Nordeste | testado (modal validada, cobertura específica parcial) | Codex, 21/12/2026 |
| 6 | ICMS interno Sudeste e Sul | testado (modal validada, cobertura específica parcial) | Codex, 21/12/2026 |
| 7 | FCP e benefícios estaduais | testado (cobertura legal parcial) | Codex, 21/12/2026 |
| 8 | ICMS-ST: Convênio, segmentos e protocolos | testado (cobertura normativa parcial) | Codex, 21/12/2026 |
| 9 | ICMS-ST/MVA por UF | testado (cobertura normativa parcial) | Codex, 21/12/2026 |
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

Tarefa 10 — modelos manuais e conferência ST/MVA. Complementar fontes e hipóteses estaduais, revisar sobreposição, CEST/NCM, vigências e condições, modelos por UF/segmento e matriz de cobertura. A [ficha ICMS-ST e MVA por UF](fontes/icms-st-mva-uf.md) registra fontes obtidas e pendências de extração; a [ficha nacional](fontes/confaz-icms-st.md) contém o catálogo e os atos. Desenvolvimento e testes locais.

## Pendências preservadas

- Cobertura atual de 1.125 ausências (453 Plano 1, 662 Plano 2, 10 Plano 4), após recuperar 43 destinos TIPI da base inicial de 1.168. Nenhuma exclusão aprovada. A Tarefa 15 revê fontes e pendências dos quatro planos; Tarefa 18 amplia a verificação.
- DIRBI vazia. TIPI até novembro de 2026 importada; edição 2027 ainda não disponibilizada pela RFB e alíquota de inventário `3.256` sem comprovação oficial. RJ cBenef e demais pendências antes registradas nos [Planos 1](SPRINT_PLANO_1.md), [2](SPRINT_PLANO_2.md), [3](SPRINT_PLANO_3.md) e [4](SPRINT_PLANO_4.md).
- ICMS interestadual nacional e parâmetros DIFAL importados. Todas as 27 alíquotas modais conferidas, hipóteses específicas e históricas parciais e pendências documentadas por UF. FCP e benefícios estaduais têm 860 observações das 27 UFs, 89 hipóteses FCP legalmente revisadas em 20 UFs e 34 benefícios; faltam hipóteses normalizadas em AC, AP, MA, PA, PI, RR, SC e complementos nas demais, incluindo a tabela cBenef RJ. Ver [ficha FCP](fontes/fcp-beneficios-estaduais.md). Referências judiciais do DIFAL e do transporte aéreo conferidas manualmente na fonte oficial do STF (coletor local recebeu HTTP 403), devendo ser atualizadas quando houver novas decisões. Transição da Reforma Tributária e catálogos/vínculos ficam nas Tarefas 14, 16 e 17.
- ICMS-ST: 25 segmentos, 1.043 CESTs principais concordantes com o catálogo existente, 2.269 referências de protocolos/convênios e 150 textos documentais de 2026. Tarefa 9 importou 13 planilhas PNST, 25 XLSX de combustíveis e atos MG/SP; 16.989 ocorrências, 74.020 campos de valor e 27 referências de disponibilidade. Cobertura legal estadual parcial, dois XLS de combustíveis a tratar, versões antigas e escopos complexos pendentes, 14 UFs sem envio PNST, 158 ocorrências com CEST individual ausente no catálogo atual. Ver [ficha nacional](fontes/confaz-icms-st.md) e [ficha por UF](fontes/icms-st-mva-uf.md). A Tarefa 10 complementa a matriz e modelos manuais.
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

### 21/12/2026 — Codex — Tarefa 3

- Tarefa 2 integrada por fast-forward à `main` e enviada atomicamente a `main` e `plano-5` no GitHub (`442a945`, refs remotas conferidas). GitHub Actions desativado.
- Conferidos atos nacionais e modificadores (Resoluções Senado 22/1989, 13/2012, 95/1996, EC 87/2015, LC 87/1996, LC 190/2022, Convênios ICMS 38/2013, 236/2021, 153/2015, 199/2022, 15/2023, LC 192/2022 e LC 227/2026). STF retornou HTTP 403 no download local; ADI 1600, Temas 1093 e 1266 e RE 1.618.130 foram conferidos na fonte oficial pela pesquisa web. Ver [ficha](fontes/icms-interestadual-nacional.md) e hashes em `saida/tarefa3-plano5/fontes/reconhecimento.json`.
- TDD da matriz e dos parâmetros: falhou inicialmente por módulo ausente, quatro testes passaram após implementação. `pnpm importar --fonte icms-interestadual-nacional --forcar --local --dados saida/tarefa3-plano5/validado/dados` → 2.934 linhas de matriz (2.808 vigentes e 126 históricas com 8% em 1989), 21 regras e 40 parâmetros DIFAL. Repetição → sem mudança. Os registros TIPI e sua atualização no mesmo dia foram preservados.
- `node ferramentas/conferir-icms-interestadual.ts --portal saida/tarefa3-plano5/fontes/portal-difal.html --dados saida/tarefa3-plano5/validado/dados --saida saida/tarefa3-plano5/conferencia-interestadual.json` → 7.020 comparações em quatro datas e zero divergências. Todos os 702 pares entre UFs cobertos em cada hipótese vigente (regional, duas hipóteses de mercadoria importada e transporte aéreo de carga). 126 pares a 7% e 576 a 12% na regra regional. Exceções de incidência preservadas.
- `pnpm base --saida saida/tarefa3-plano5/indagatrix.sqlite` → exit 0. Conferência SQLite real: 27 origens e 27 destinos, nenhum par interno, duplicidade vigente ou regra órfã, 21 regras, 40 parâmetros, inclusão futura do IS na base do ICMS em 01/01/2027 e 11.103 linhas TIPI preservadas.
- `pnpm test` → 65 arquivos, 271 testes passaram; `pnpm verificar` e tsc do site → exit 0. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 141 testes passaram com build de fixture. Tarefa exclusivamente de dados. Nenhuma rota nova e nenhum código visual alterado. Build real anterior e cobertura de 1.125 ausências preservados; a Tarefa 17 integra os catálogos e a Tarefa 18 verifica o build real do Grupo 5.
- Fonte complementar SVRS obtida em HTML (3.524.277 bytes) com as 27 UFs. As datas e atos de alíquotas internas aguardam validação estadual, começando na Tarefa 4.
- Documentação atualizada em FONTES, BUSCA-DE-FONTES, DADOS, INDEX, ERROS_E_CORRECOES, plano, ficha ICMS/DIFAL e sprint. Próximo passo: Tarefa 4.

## Recomendações

- Acompanhar a margem de arquivos conforme as partições de dados estaduais cresçam. A compactação de HTML dos documentos fiscais e o refinamento visual ficam para a etapa própria.

### 21/12/2026 — Codex — Tarefa 4

- Tarefa 3 integrada por fast-forward à main e enviada atomicamente ao GitHub em main e plano-5 (f558065, referências conferidas). GitHub Actions desativado. Tarefa 4 executada na branch plano-5, PC local.
- Conferidos atos estaduais, RICMS, documentos complementares e SINTEGRA. Portal DIFAL/SVRS diverge das modais AM, PA, RO e TO. Confirmada eficácia de 20% do DF em 22/01/2024 e mudança de MS para 19% em 11/03/2027. PDF original de MT teve redações superadas por Decreto 1.127/2017 e LC 708/2021. Portal consolidado MT retornou ECONNRESET, lei consolidada ALMT exigiu CAPTCHA; atos oficiais no IOMAT e páginas oficiais indexadas conferidos. Índice RO apresentou conteúdo de outro ato. Ver [ficha de fontes](fontes/icms-interno-norte-centro-oeste.md).
- TDD: teste inicialmente falhou por módulo ausente. Importadores por UF com proteção por hash, 11 modelos manuais e tabelas particionadas. Importação local inicial em diretório de validação e coleta final em dados/ com 289 linhas e 11 referências, sem rejeição. Repetição do comando com --forcar → 11 fontes sem mudança. Atualizações por UF preservam o arquivo diário das Tarefas 2 e 3.
- node ferramentas/conferir-icms-interno.ts --portal saida/tarefa3-plano5/fontes/portal-difal.html --dados dados --saida saida/tarefa4-plano5/conferencia.json → 11 modais, 289 registros (273 vigentes pela data, 14 históricos, 2 futuros, 97 com NCM expressa, 27 isenções), 311 registros de confronto do portal, quatro divergências modais e quatro pares de classificação literal sobrepostos com descrição própria. Zero erros estruturais. 205 registros sem início declarado; conservados como observação ou histórico com fim expresso.
- pnpm base --saida saida/tarefa4-plano5/indagatrix-final.sqlite → exit 0. Consultas SQLite conferiram 289 linhas, 273 vigentes, duas futuras de MS, uma modal por UF, 11 referências e tabela manual vazia. pnpm test → 66 arquivos, 274 testes passaram. pnpm verificar e pnpm --filter @indagatrix/site exec tsc --noEmit → exit 0.
- Layout e código do site preservados; build real de páginas será atualizado na Tarefa 17. Não houve novo build nesta tarefa de dados. Fontes, dados, busca de fontes, erros, plano, índice e sprint atualizados. Cobertura modal validada; especificidades, datas históricas e lacunas regulamentares permanecem pendentes por UF, sem presumir NCM nem incidência. Próximo passo: Tarefa 5.

### 21/12/2026 — Codex — Tarefa 5

- Tarefa 4 integrada por fast-forward à main e enviada atomicamente ao GitHub nas duas branches (c28c5d3, refs conferidas). GitHub Actions desativado.
- TDD: a expectativa de nove novas UFs falhou antes da implementação. Importadores particionados, nove modelos manuais e referências por UF. Coleta real com `pnpm importar --fonte icms-interno-al,icms-interno-ba,icms-interno-ce,icms-interno-ma,icms-interno-pb,icms-interno-pe,icms-interno-pi,icms-interno-rn,icms-interno-se --forcar --local` → nove fontes OK, 81 linhas e nove referências incluídas, sem rejeição. Repetição → nove fontes sem mudança.
- `node ferramentas/conferir-icms-interno.ts --regiao nordeste --portal saida/tarefa3-plano5/fontes/portal-difal.html --dados dados --saida saida/tarefa5-plano5/conferencia.json` → 81 linhas (67 vigentes, 14 históricas, 18 com NCM expressa, quatro isenções e 26 sem início declarado), quatro divergências modais e zero erros estruturais. 173 registros de confronto no Portal DIFAL.
- `pnpm base --saida saida/tarefa5-plano5/indagatrix-final.sqlite` → exit 0; SQLite com 370 linhas, 20 UFs e 20 referências, uma modal vigente por UF e tabela manual vazia. `pnpm test` → 66 arquivos, 274 testes passaram. `pnpm verificar` e `pnpm --filter @indagatrix/site exec tsc --noEmit` → exit 0. Testes focados repetidos após reforço das expectativas de MA, AL, PI e SE: seis passaram.
- A cobertura específica e histórica continua parcial. MA com lei e RICMS indisponíveis por erro de certificado (modal e redução da cesta confirmadas pelo boletim oficial IMESC); RN com RICMS original e consolidação pendente; portal AL em manutenção; RICMS PB excedeu o tempo de coleta. Ver [ficha de fontes](fontes/icms-interno-nordeste.md) e relatório local. FCP e benefícios na Tarefa 7. Layout preservado, build de páginas estaduais na Tarefa 17. Próximo passo: Tarefa 6.

### 21/12/2026 — Codex — Tarefa 6

- Tarefa 5 integrada por fast-forward à main e enviada atomicamente ao GitHub nas duas branches (ec00acf, referências remotas conferidas). GitHub Actions desativado.
- TDD: a expectativa de 27 UFs e sete novos modelos manuais falhou antes da implementação. Confrontadas as normas estaduais e modificadores, RICMS do RS recuperado do corpo oficial consolidado, tabela PDF da SEFAZ-RJ devolveu HTML de proteção. Preservadas condições, vigências e classificações originais. RJ 20% sem FECP, PR 19,5% desde 18/03/2024.
- Coleta local real `pnpm importar --fonte icms-interno-es,icms-interno-mg,icms-interno-rj,icms-interno-sp,icms-interno-pr,icms-interno-rs,icms-interno-sc --forcar --local` → sete fontes OK, 155 linhas e sete referências incluídas, sem rejeição. Revisão de MG e RS adicionou 12 registros e complementou a condição de bebidas do RS; 167 linhas abertas ao final. Sete modelos manuais gerados. Repetição final das sete fontes → sem mudança.
- `node ferramentas/conferir-icms-interno.ts --regiao sul-sudeste --portal saida/tarefa3-plano5/fontes/portal-difal.html --dados dados --saida saida/tarefa6-plano5/conferencia.json` → 167 registros, 161 vigentes, seis históricos, 28 com NCM expressa, 86 sem início declarado, 376 observações do Portal DIFAL, duas divergências modais (RJ e PR), zero erros estruturais. Com `--regiao todas --saida saida/tarefa6-plano5/conferencia-27-ufs.json` → 537 registros, 27 UFs, 501 vigentes, 34 históricos, dois futuros, 143 com NCM expressa, 31 isenções, 860 observações do portal, dez divergências modais, zero erros estruturais.
- `pnpm base --saida saida/tarefa6-plano5/indagatrix-final.sqlite` → exit 0. SQLite com 537 registros e 27 referências abertas (538 e 29 físicos após a revisão da mesma data), uma modal vigente por UF e tabela manual vazia. `pnpm test` → 66 arquivos, 274 testes passaram. `pnpm verificar` e `pnpm --filter @indagatrix/site exec tsc --noEmit` → exit 0. Testes focados de importador e modelos: seis passaram.
- Cobertura específica e histórica parcial, detalhada na [ficha Sul e Sudeste](fontes/icms-interno-sul-sudeste.md). As 27 modais e as referências estaduais estão disponíveis para a Tarefa 7. Layout Órbita preservado e build de páginas estaduais previsto na Tarefa 17. Documentação de fontes, dados, busca de fontes, erros, índice, plano e sprint atualizada. Próximo passo: Tarefa 7 (FCP e benefícios estaduais).

### 21/12/2026 — Codex — Tarefa 7

- Tarefa 6 integrada por fast-forward à main e enviada atomicamente ao GitHub nas duas branches (2465cbc), referências remotas conferidas e GitHub Actions desativado.
- TDD: teste falhou por módulo ausente; implementados esquemas, extração das observações, hipóteses legais, validação de fonte/vigência, partições por UF e 54 modelos manuais. Revisão da lei do AM e PB e atos de 20 UFs. Coleta inicial falhou no AC por TLS; `NODE_USE_SYSTEM_CA=1` resolveu com a cadeia confiável do Windows. FCP incorporado à alíquota em PE explicitado.
- Coleta final `pnpm importar --fonte <fcp-portal-difal e 23 fcp-beneficios-uf> --forcar --local --dados saida/tarefa7-plano5/validado/dados` → 24 fontes OK, 860 observações, 27 referências, 89 hipóteses de FCP e 34 benefícios, sem rejeições. Copiados os CSVs e metadados conferidos para dados/. Repetição integral com o mesmo comando → 24 fontes sem mudança.
- `pnpm base --saida saida/tarefa7-plano5/indagatrix-final.sqlite` → exit 0. Conferência SQLite: todas as contagens por UF correspondem ao quadro, zero vínculos ICMS inexistentes, zero percentuais inválidos, 537 registros de ICMS interno, 27 referências, 2.856 registros de cBenef preservados. Relatório local em `saida/tarefa7-plano5/conferencia.json`.
- `pnpm test` → 67 arquivos, 278 testes passaram. `pnpm verificar`, `pnpm --filter @indagatrix/site exec tsc --noEmit` e `git diff --check` → exit 0. Layout preservado; build de fichas estaduais na Tarefa 17.
- Revisão normativa parcial, sete UFs sem hipóteses FCP normalizadas (AC, AP, MA, PA, PI, RR, SC), complementação específica e histórica nas demais. cBenef RJ de dezembro/2026 retorna HTML de bloqueio; MG10000009 comprovado no ato específico, sem CST expresso. Fontes, dados, busca de fontes, erros, ficha cBenef, plano, índice e sprint atualizados. Próximo passo: Tarefa 8.

### 21/12/2026 — Codex — Tarefa 8

- Tarefa 7 integrada por fast-forward à main e enviada atomicamente ao GitHub nas duas branches (ce44a7a), referências remotas conferidas e Actions desativado.
- TDD: teste inicial falhou por módulo ausente. Implementados segmento oficial, ocorrência documental de mercadoria e cláusulas/notas, disponibilidade por UF, catálogo de publicações, sumários e textos de atos. Convênio 142/2018 e PNST/MVA reconhecidos; 60 sumários de protocolos (1967–2026) e 61 de convênios (1966–2026) percorridos. Quatro endereços errados do sumário de 2026 corrigidos com verificação de título, preservando a referência original; um ato (38/2026) com ementa divergente identificado. Marcação de revogação do Protocolo 30/2026 preservada.
- `pnpm importar --fonte confaz-st-convenio142,confaz-st-portal,confaz-st-indice-protocolo,confaz-st-indice-convenio,confaz-st-atos-protocolo-2026,confaz-st-atos-convenio-2026 --forcar --local --dados saida/tarefa8-plano5/validado/dados` → seis fontes OK após correções. Reprodução final a partir dos seis pacotes brutos locais conferidos por hash em `saida/tarefa8-plano5/final/dados` → seis fontes OK, repetição forçada → seis sem mudança. Copiada a versão final validada para dados/, sem versões intermediárias de ensaio.
- `pnpm base --saida saida/tarefa8-plano5/indagatrix-final.sqlite` → exit 0. SQLite: 25 segmentos, 1.593 ocorrências, 739 dispositivos, 27 referências UF, 172 referências de publicação (147 planilhas), 2.269 ementas e 150 textos de atos de 2026. Dos 1.043 CESTs principais, zero ausentes, extras, duplicados ou segmentos incompatíveis; 89 FCP e 34 benefícios preservados. Relatório local `saida/tarefa8-plano5/conferencia.json`.
- `pnpm test` → 68 arquivos, 284 testes passaram. `pnpm verificar`, `pnpm --filter @indagatrix/site exec tsc --noEmit` e `git diff --check` → exit 0. Layout Órbita preservado, build de fichas estaduais previsto na Tarefa 17.
- Cobertura normativa parcial: textos históricos anteriores a 2026 ainda exigem conferência dos atos originais, alterações e revogações; escopos complexos por origem/destino conservados em texto; 14 UFs sem planilhas no PNST, MVA/escopo estadual aguardam Tarefa 9. Fontes, dados, busca de fontes, erros, índice, ficha ICMS-ST, plano e sprint atualizados. Próximo passo: Tarefa 9.

### 21/12/2026 — Codex — Tarefa 9

- Tarefa 8 integrada por fast-forward à main e enviada atomicamente ao GitHub nas duas branches (d639225), referências conferidas e Actions desativado.
- TDD com falha inicial por módulo ausente; quatro testes focados de percentuais, zero, identidade UF, fórmulas armazenadas, subcabeçalhos e seleção de edição. Coletadas 13 planilhas PNST e 25 XLSX de MVA de combustíveis, incluindo recuperação direta do AC. ES/PE disponibilizam XLS binário, pendentes de leitura. O Anexo VII/Parte 2 de MG (trechos 4–6) foi extraído e os atos de SP CAT 68/2019 e SRE 34/2026 ficaram como referências legais. Aba de Bicicleta da planilha PE declara SP e foi isolada sem atribuir valores. As planilhas antigas são observações documentais.
- Reprodução local dos arquivos oficiais em `saida/tarefa9-plano5/final-lf/dados` por `node saida/tarefa9-plano5/importar-local.mjs --final` → 41 fontes/revisões OK. Repetição forçada com `--final --repetir` → 41 sem mudança. CSVs finais copiados para dados/ e hashes em `saida/tarefa9-plano5/hashes-importados.json`. Os campos de consulta tiveram espaços/quebras normalizados, com células originais preservadas em JSON. Coleta real `pnpm importar --fonte confaz-st-mva-pnst-go,confaz-st-mva-combustivel-rn,st-mva-estadual-mg,st-mva-estadual-sp --forcar --local --dados saida/tarefa9-plano5/teste-real-final/dados` → quatro fontes OK e dez CSVs idênticos à reprodução.
- `pnpm base --saida saida/tarefa9-plano5/indagatrix-final.sqlite` → exit 0. SQLite: 27 referências UF, 277 documentos/abas, 16.989 linhas de mercadorias/hipóteses, 74.020 campos de valores (27.714 MVA numéricas, 5.943 ajustadas), zero vínculos documento/item inexistentes. 1.043 CESTs, 89 FCP e 34 benefícios preservados. Relatório `saida/tarefa9-plano5/conferencia.json`.
- `pnpm test` → 69 arquivos, 288 testes passaram. `pnpm verificar`, `pnpm --filter @indagatrix/site exec tsc --noEmit` e `git diff --check` → exit 0. Layout preservado, build de fichas estaduais na Tarefa 17.
- A cobertura da legislação estadual permanece parcial: normalização de MG e referências de SP, planilhas PNST e combustíveis como publicações documentais; faltam leitura dos XLS ES/PE, consolidação de atos estaduais, regras com múltiplos valores/âmbitos e vigências históricas. Pendências por UF na [ficha ICMS-ST e MVA](fontes/icms-st-mva-uf.md); FONTES, DADOS, BUSCA-DE-FONTES, ERROS_E_CORRECOES, plano, índice e sprint atualizados. Próximo passo: Tarefa 10.
