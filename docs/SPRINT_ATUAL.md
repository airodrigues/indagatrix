# Sprint atual — Plano 5: Estaduais, arrecadação e integridade tributária

**Branch:** `plano-5` · **Ambiente:** PC local · **Plano:** [tarefas 1 a 19](superpowers/plans/2026-12-21-plano-5-estaduais-arrecadacao.md).

A branch parte de `725db03` de `codex/orbita`, mantendo o layout e todo o trabalho da Órbita. O Plano 4 está fechado e integrado à main em `5863d01`. As Tarefas 1 a 12 e as primeiras etapas das Tarefas 13 a 17 do Plano 5 foram integradas por fast-forward à main e enviadas ao GitHub (`e67396d`, com registro documental posterior). Histórico preservado em [Plano 4](SPRINT_PLANO_4.md) e [Órbita](SPRINT_ORBITA.md). O [prompt do usuário](../PROMPT_PLANO_5.md) foi lido integralmente e incorporado às tarefas.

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
| 10 | Modelos manuais e conferência ST/MVA | testado (rotas e modelos, cobertura legal parcial) | Codex, 21/12/2026 |
| 11 | GNRE | testado (dados reais e build isolado da seção) | Codex, 22/12/2026 |
| 12 | DARF | testado (dados reais, índice de busca e build isolado) | Codex, 22/12/2026 |
| 13 | Simples Nacional e ICMS do Simples nas UFs | testado parcial (anexos 2018–2033+ e sublimite 2026; pendências legais abertas) | Codex, 22/12/2026 |
| 14 | IBS/CBS: alíquotas, transição e integridade | testado parcial (parâmetros nacionais e conferência inicial; hipóteses específicas abertas) | Codex, 22/12/2026 |
| 15 | IS nas fichas e pendências anteriores | testado parcial (IS validado nas fichas, busca corrigida, revisão de fontes em aberto) | Codex, 22/12/2026 |
| 16 | Relações bidirecionais e consultas para Órbita | testado parcial (contrato local e matriz inicial; auditoria integral aberta) | Codex, 22/12/2026 |
| 17 | Catálogo, fichas, busca e SEO | testado parcial (catálogos estaduais e busca; matriz integral aberta) | Codex, 22/12/2026 |
| 18 | Cobertura, acessibilidade e orçamentos | pendente | — |
| 19 | Fechamento local e revisão independente | pendente | — |

## Próximo passo

Tarefa 18 — cobertura, acessibilidade e orçamentos locais, incluindo build integral e confronto com o inventário do Grupo 5. Pendências da Tarefa 17: ampliar a matriz de rotas e vínculos, especialmente atos, protocolos, versões documentais e ligações inversas nas fichas existentes. Pendências da Tarefa 16: ampliar a conferência dos vínculos e da documentação oficial, especialmente a classificação estadual condicional, anexos legais ainda sem relações estruturadas e referências de CFOP nos demais campos documentais. Ver [contrato de consulta fiscal](CONSULTAS_FISCAIS.md). Pendências da Tarefa 15: completar DIRBI (187 itens reconhecidos, faltam 125–148), demais fontes e integridade documental conforme a [revisão das pendências](fontes/revisao-pendencias-plano-5.md). Pendências das Tarefas 13 e 14 preservadas nas fichas [Simples Nacional](fontes/simples-nacional.md) e [IBS/CBS](fontes/ibs-cbs-parametros.md). Desenvolvimento e testes locais.

## Pendências preservadas

- Cobertura atual de 1.125 ausências (453 Plano 1, 662 Plano 2, 10 Plano 4), após recuperar 43 destinos TIPI da base inicial de 1.168. Nenhuma exclusão aprovada. A Tarefa 15 revê fontes e pendências dos quatro planos; Tarefa 18 amplia a verificação.
- DIRBI vazia. TIPI até novembro de 2026 importada; edição 2027 ainda não disponibilizada pela RFB e alíquota de inventário `3.256` sem comprovação oficial. RJ cBenef e demais pendências antes registradas nos [Planos 1](SPRINT_PLANO_1.md), [2](SPRINT_PLANO_2.md), [3](SPRINT_PLANO_3.md) e [4](SPRINT_PLANO_4.md).
- ICMS interestadual nacional e parâmetros DIFAL importados. Todas as 27 alíquotas modais conferidas, hipóteses específicas e históricas parciais e pendências documentadas por UF. FCP e benefícios estaduais têm 860 observações das 27 UFs, 89 hipóteses FCP legalmente revisadas em 20 UFs e 34 benefícios; faltam hipóteses normalizadas em AC, AP, MA, PA, PI, RR, SC e complementos nas demais, incluindo a tabela cBenef RJ. Ver [ficha FCP](fontes/fcp-beneficios-estaduais.md). Referências judiciais do DIFAL e do transporte aéreo conferidas manualmente na fonte oficial do STF (coletor local recebeu HTTP 403), devendo ser atualizadas quando houver novas decisões. Transição da Reforma Tributária e catálogos/vínculos ficam nas Tarefas 14, 16 e 17.
- ICMS-ST: 25 segmentos, 1.043 CESTs principais concordantes com o catálogo existente, 2.269 referências de protocolos/convênios e 150 textos documentais de 2026. Tarefas 9 e 10 importaram 13 planilhas PNST, 27 planilhas de combustíveis (incluídos os XLS históricos de ES/PE) e atos MG/SP; 19.130 ocorrências, 77.840 campos de valor e 27 referências de disponibilidade, incluindo os anexos AM e PB. Cobertura legal estadual parcial, versões antigas e escopos complexos pendentes, 14 UFs sem envio PNST, 162 ocorrências com CEST individual ausente no catálogo atual (160 com referência nacional histórica). O relatório por UF/segmento aponta 375 combinações sem ocorrência normalizada, 47 classificações literais divergentes (37 com correspondência histórica) e 3.446 grupos de sobreposição documental, dos quais 231 têm valores distintos em contexto mais restrito. Ver [ficha nacional](fontes/confaz-icms-st.md) e [ficha por UF](fontes/icms-st-mva-uf.md).
- A auditoria da Órbita identifica ausência da camada estadual, alíquotas nominais de IBS/CBS, IS exibido apenas por contagem, vínculos e contexto do código central. Tarefas 2 a 17 incorporam os dados e funcionalidades. A apresentação visual será refinada depois por outro agente.
- Em 21/12/2026 o usuário aprovou até 95.000 arquivos, fichas estáticas e relações volumosas agrupadas. Último build integral do portal na Tarefa 10 com 91.996 arquivos após reconstrução isolada do índice de atualizações, busca 2.000. As Tarefas 11 e 12 adicionaram 166 e 1.143 rotas verificadas em builds isolados, com projeção de aproximadamente 93.305 arquivos antes das tarefas restantes. Nenhum deploy Cloudflare, CI desativada e prévia privada preservada.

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

### 21/12/2026 — Codex — Tarefa 10 (etapa de dados)

- Retomada em `plano-5`, commit `21b0e9c`, já com as Tarefas 1–9. Revisado o PROMPT_PLANO_5, a spec e a auditoria da Órbita. TDD dos modelos manuais e dos dois importadores XLS: falhas iniciais por módulo ausente e número de fontes (25); testes focados passaram após implementação. Gerados 27 modelos, com códigos e classificações como texto para preservar zeros, validação de CEST/segmento, unidade, vigência e duplicidade, e tabela manual particionada (vazia).
- Leitura local dos dois XLS oficiais de combustíveis por XLrd 2.0.2, com 822 células materiais em duas abas não vazias e 224 mesclas. Transcrição atrelada aos hashes originais, reconhecimento da data de efeitos e dos valores armazenados, conferida contra as células percentuais. Reprodução local de três fontes (ES, PE e disponibilidade) → OK, sem rejeições; repetição forçada → três sem mudança. Conferido também o fluxo normal de seleção e coleta com as respostas oficiais arquivadas, sem nova requisição externa. 2 documentos, 28 itens e 297 campos adicionais. A vigência jurídica atual do combustível continua sujeita à revisão normativa.
- `node ferramentas/conferir-st-mva.ts --saida saida/tarefa10-plano5/conferencia.json` → exit 0, 675 combinações UF/segmento, 412 sem ocorrência normalizada, 3.144 grupos candidatos de sobreposição, 45 classificações literais divergentes e zero erros estruturais. Matriz `saida/tarefa10-plano5/matriz-uf-segmento.csv`. `pnpm base --saida saida/tarefa10-plano5/indagatrix-final.sqlite` → exit 0, 279 documentos, 17.017 itens, 74.317 campos, 27 UFs com planilha de combustível, 1.043 CESTs e 34 benefícios; `PRAGMA quick_check` → `ok`.
- `pnpm test` → 70 arquivos, 290 testes passaram. `pnpm verificar`, `pnpm --filter @indagatrix/site exec tsc --noEmit` e `git diff --check` → exit 0. Código visual e dados anteriores preservados. Nenhum build real novo, CI remota ou deploy. Não foi aprovado qualquer descarte de pendências.
- Atualizados DADOS, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, INDEX, plano, ficha ST/MVA e sprint. A Tarefa 10 permanece em andamento: revisar atos estaduais, sobreposições e vigências de hipóteses, e implementar as rotas previstas. O último build real com TIPI está em `saida/tarefa2-plano5/dist-final`; o diretório padrão `site/dist` é anterior à TIPI e o primeiro comando de cobertura nele retornou 1.168 ausências. `pnpm cobertura --dist saida/tarefa2-plano5/dist-final` → exit 1 esperado, 1.125 ausências, preservadas as 43 recuperações da Tarefa 2.

### 21/12/2026 — Codex — Tarefa 10 (retomada)

- Tarefa 9 integrada por fast-forward à main e enviada atomicamente a main e plano-5 (21b0e9c), refs remotas conferidas. GitHub Actions desativado. O commit local 7264e01 da Tarefa 10 foi preservado.
- TDD da validação de períodos do mesmo código de hipótese: a regressão aceitou inicialmente duas vigências sobrepostas. O importador agora recusa a interseção inclusive na data limite e aceita intervalos consecutivos disjuntos. O relatório local foi regenerado, com 675 combinações, 412 sem ocorrência e zero erros estruturais; 3.144 candidatos a sobreposição documental continuam pendentes de revisão legal.
- pnpm test: 70 arquivos, 290 testes passaram; pnpm verificar: exit 0. Nenhuma alteração visual. Tarefa 10 em andamento, próxima etapa de conferência legal e rotas conforme descrito acima.

### 21/12/2026 — Codex — Tarefa 10 (conferência legal e rotas)

- Recuperada a edição de 18/12/2026 do Anexo 05/PB, 194 páginas, com 357 linhas completas e 1.503 campos. A conferência visual de quatro páginas validou os limites da extração. Recuperadas também as duas redações da Lei AM 6.108/2022, 48 documentos, 1.756 linhas e 2.020 campos, separando os anexos de antecipação dos de ST. Repetição de pnpm importar --fonte st-mva-estadual-am,st-mva-estadual-pb,st-mva-disponibilidade --forcar --local: três fontes sem mudança.
- Revistos atos complementares estaduais e a transição de combustíveis. A fonte nacional histórica contém referência para 160 das 162 ocorrências CEST ausentes do catálogo atual e para 37 das 47 divergências literais de NCM. Permanecem 375 combinações UF/segmento sem ocorrência e 231 contextos documentais prioritários para conferência legal, dos quais 206 em campos da mesma linha. O relatório final e a matriz por UF conservam a posição, a origem e as pendências.
- node ferramentas/conferir-st-mva.ts --saida saida/tarefa10-plano5/conferencia-final.json: zero erros estruturais, 328 documentos, 19.130 itens, 77.840 campos de valor, 31.044 MVA numéricas (6.690 ajustadas). pnpm base --saida saida/tarefa10-plano5/indagatrix-validado.sqlite: exit 0 e PRAGMA quick_check = ok.
- Rotas de ICMS-ST/MVA implementadas com o layout Órbita, índices por segmento e UF, paginação de 45 linhas, fontes e condições. Auditoria parcial dos HTMLs reais: 2.665 rotas, 101.835 links internos, 78.144 registros exibidos e esperados, zero erros. Testes de cinco rotas reais em 390 e 1.366 px: todos HTTP 200, sem overflow e zero violações axe.
- pnpm test: 70 arquivos, 293 testes aprovados. pnpm verificar e tsc do site: exit 0. pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5: 142 testes aprovados. Build integral finalizado com exit 0, 89.434 páginas, em saida/tarefa10-plano5/dist-validado. pnpm cobertura --dist saida/tarefa10-plano5/dist-validado: exit 1 esperado, 1.125 ausências anteriores preservadas.
- Auditoria integral das 2.665 rotas ST/MVA e sitemap geral: 101.835 links internos e 78.144 registros preservados, zero erros. Máximos do grupo de 1.191 nós e 8.055 bytes gzip. O build integral inicial tinha 91.992 arquivos e 2.000 arquivos de busca.
- O orçamento global detectou 1.969 nós no índice de atualizações, que cresceu para 221 registros. Corrigida a paginação para manter 100 linhas e a seleção por tabela em toda a lista. TDD: 106 linhas inicialmente renderizadas na fixture, depois 100 e seis na segunda página. Repetidos pnpm test (293), pnpm verificar, tsc e e2e (142), todos aprovados. A página foi reconstruída isoladamente pelo Astro sobre o mesmo SQLite real e incorporada à saída do build local, com 1.126 nós e 221 registros acessíveis. Quatro arquivos de recursos adicionais da reconstrução isolada permanecem na medição de 91.996 arquivos. Edge local validou a terceira página, filtro e axe em 390 e 1.366 px.
- pnpm orcamentos --dist saida/tarefa10-plano5/dist-validado: exit 0, 95 rotas da amostra e limites de arquivos aprovados. Tarefa 10 testada localmente, cobertura normativa parcial preservada. Atualizados FONTES, DADOS, BUSCA-DE-FONTES, SITE, INDEX, ERROS_E_CORRECOES, plano, ficha de ICMS-ST/MVA e sprint. Próximo passo: Tarefa 11 — GNRE.

### 21/12/2026 — Codex — integração da Tarefa 10

- Tarefa 10 integrada por fast-forward à main, incluindo os três commits locais até f63132d, com cobertura normativa parcial e validação local registradas. GitHub Actions verificado como desativado; envio conjunto de main e plano-5. Próximo passo: Tarefa 11 — GNRE.

### 21–22/12/2026 — Codex — Tarefa 11

- Reconhecida a página F076 do Portal GNRE e suas consultas de tabela. A coleta obtém as 25 UFs oficiais, 19 receitas nacionais, 419 cadastros por UF e modalidade, 3.361 registros auxiliares, 25 versões e 179 consultas. ES/SP fora do Portal GNRE foram documentados com referências oficiais DUA e DARE. A divergência CE no código 100080 entre versão e consulta de múltiplas receitas ficou explícita na ficha. Todos os vínculos nacionais e estaduais de receita foram conferidos.
- TDD de códigos/UF, variantes Courier, zeros preservados, marcadores de ausência e vigências operacionais. Coleta real inicialmente encontrou marcadores de ausência nas tabelas AL e DF. Após ajuste, pnpm importar --fonte portal-gnre-tabelas --forcar --local --dados saida/tarefa11-plano5/validacao/dados e a importação em dados/ concluíram com sucesso, com sete CSVs idênticos byte a byte. 52 consultas sem registros e 15 duplicatas exatas contabilizadas.
- pnpm base --saida saida/tarefa11-plano5/indagatrix.sqlite: exit 0 e PRAGMA quick_check = ok. Enumeração da base real: 166 rotas únicas, 45/45 destinos do inventário, todas no sitemap geral. Build Astro isolado da seção: 166 HTMLs, 4.216 links internos, 507 nós e 5.918 bytes gzip nos máximos, zero erros. Relatório em saida/tarefa11-plano5/conferencia-rotas.json.
- pnpm test: 71 arquivos e 297 testes aprovados; pnpm verificar e tsc do site: exit 0. pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5: 143 testes aprovados. Após a inclusão do aviso de discrepância CE, a regressão focada de dados e importadores (21) e o e2e GNRE passaram novamente.
- Atualizados DADOS, FONTES, BUSCA-DE-FONTES, ERROS_E_CORRECOES, SITE, INDEX, plano, ficha de GNRE e sprint. Build integral e ampliação da busca/SEO do Plano 5 nas Tarefas 17 e 18. Trabalho e testes no PC local. Próximo passo: Tarefa 12 — DARF.
- Edge local sobre o build real isolado: seis rotas em 390 e 1.366 px, 12 análises HTTP 200, zero overflow ou violações axe.

### 22/12/2026 — Codex — integração da Tarefa 11

- Tarefa 11 integrada à main por fast-forward, com dados e rotas GNRE testados localmente. GitHub Actions desativado. Envio atômico das branches main e plano-5. Próximo passo: Tarefa 12 — DARF.

### 22/12/2026 — Codex — Tarefa 12

- API SIEF F173 consultada em 22/12. Os 1.131 registros coincidem com o bruto da Tarefa 1 após ordenar receitas/atos/órgãos. TDD de zeros iniciais, múltiplas redações, datas invertidas e conflito de fundamento. Importação em pasta de validação e em dados/ gerou três CSVs idênticos. Repetição forçada de pnpm importar --fonte rfb-darf-sief --forcar --local: sem mudança.
- pnpm base --saida saida/tarefa12-plano5/indagatrix.sqlite: exit 0, PRAGMA quick_check = ok. Conferência da base: 1.131 códigos, 947 vigentes, 184 extintos, 435 fundamentos, 2.816 vínculos, zero órfãos e 199 códigos sem fundamento informado. Catálogo e histórico preservam cada vigência expressa.
- Enumeração: 1.143 rotas, 1.132/1.132 destinos do inventário privado, todas no sitemap geral. Build Astro isolado com base real em saida/tarefa12-plano5/dist-darf: 1.143 rotas, 2.296 links internos DARF, 2.816 fundamentos exibidos, 199 ausências explícitas, zero erros. Máximos de 730 nós e 8.417 bytes gzip.
- Índice real em saida/tarefa12-plano5/busca: 1.999 JSONs e 52.903.793 bytes, todos os 1.131 destinos DARF indexados. Cinco consultas reais por código/denominação (inclusive registros extintos e código sem zeros) localizaram o destino esperado.
- pnpm test: 72 arquivos e 300 testes aprovados. pnpm verificar e tsc do site: exit 0. E2E inicialmente identificou seletor ambíguo de data na fixture, pois a data do ato coincidia com a extinção da receita. Corrigida a própria asserção para verificar os dois elementos pelos respectivos papéis. Teste focal e repetição completa: 144 e2e aprovados.
- Documentação de FONTES, DADOS, BUSCA-DE-FONTES, ERROS_E_CORRECOES, SITE, INDEX, plano, ficha SIEF e sprint atualizada. Build integral do portal e conferência global ficam nas Tarefas 17 e 18. Próximo passo: Tarefa 13 — Simples Nacional e ICMS do Simples nas UFs.
- Edge local sobre o build isolado real, inclusive pesquisa DARF: seis rotas em 390 e 1.366 px, 12 análises HTTP 200, zero overflow ou violações axe.

### 22/12/2026 — Codex — integração da Tarefa 12

- Tarefa 12 integrada à main por fast-forward, com catálogo DARF e busca testados localmente. GitHub Actions desativado. Envio atômico de main e plano-5. Próximo passo: Tarefa 13 — Simples Nacional.

### 22/12/2026 — Codex — primeira etapa da Tarefa 13

- Main e plano-5 confirmadas no GitHub em `4b442cf` após a integração da Tarefa 12. Tarefa 13 iniciada localmente na branch plano-5.
- Reconhecidos os 10 quadros da LC 123 consolidada e os 40 da LC 214 atualizada pela LC 227, mais Portaria CGSN 54/2025 e comunicado oficial. TDD dos cinco anexos, vigências, seis faixas, notas, células mescladas e alcance das 27 UFs. `pnpm importar --fonte camara-simples-anexos --forcar --local` → 50 tabelas, 15 de alíquotas e deduções e 35 de partilha. `pnpm importar --fonte cgsn-sublimite-2026 --forcar --local` → 27 registros. Ambas as fontes repetidas → sem mudança. Brutos e coleta em diretórios locais.
- `pnpm base --saida saida/tarefa13-plano5/indagatrix.sqlite` → exit 0. Conferência da base e HTML: 10 tabelas vigentes, 40 futuras, valor de R$ 3.600.000,00 para as 27 UFs em 2026. Build Astro isolado em `saida/tarefa13-plano5/dist-simples` → seis rotas e canônicas corretas, cinco anexos com 10 matrizes cada, 27 linhas de sublimite na raiz. Edge local: seis rotas em 390 e 1.366 px, 12 HTTP 200, sem overflow ou violações axe.
- `pnpm test` → 73 arquivos, 303 testes aprovados. `pnpm verificar` e `pnpm --filter @indagatrix/site exec tsc --noEmit` → exit 0. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 144 testes aprovados.
- Próximo passo detalhado na [ficha Simples Nacional](fontes/simples-nacional.md): obter os atos CGSN com texto integral e datas, completar histórico, opção IBS/CBS e ICMS estadual. A compilação web da RFB retornou somente a aplicação HTML ao coletor local e o DOU segue com CAPTCHA. Cobertura específica estadual e índice geral de busca pendentes. Documentação da tarefa e das áreas afetadas atualizada; layout Órbita preservado e nenhuma publicação executada.

### 22/12/2026 — Codex — integração da Tarefa 13

- Primeira etapa da Tarefa 13 integrada à main, com anexos e sublimites testados localmente. Pendências legais permanecem abertas. GitHub Actions desativado. Próximo passo autorizado: Tarefa 14.

### 22/12/2026 — Codex — início da Tarefa 14

- Integração da primeira etapa da Tarefa 13 por fast-forward, push atômico de main e plano-5 e confirmação das duas referências remotas em `5daad94`. GitHub Actions segue desativado. Desenvolvimento na branch plano-5.
- Reconhecidas as fontes EC 132/2023, LC 214 atualizada pela LC 227, Resolução do Senado 61/2026, Anvisa e confirmação na cartilha RFB. TDD de identidade, valores e vigências, diferenciação das naturezas e rejeição de divergências. `pnpm importar --fonte ibs-cbs-parametros-legais --forcar --local` em validação e em dados/ → 17 registros, zero rejeições. Repetição → sem mudança.
- `pnpm base --saida saida/tarefa14-plano5/indagatrix.sqlite` → exit 0. Conferência local 4.449 relações LC 214, zero classificações sem correspondência por código e início; 12 relações NCM em cinco códigos e 36 relações NBS em 12 códigos sem correspondência. 1.609 correlações NFS-e, 191 ocorrências relativas a oito códigos cTribNac ausentes; demais referências preenchidas conferidas no catálogo histórico. Relatório `saida/tarefa14-plano5/conferencia-base.json`.
- Build isolado de dez rotas reais em `saida/tarefa14-plano5/dist-ibs`: consulta geral, capa da reforma, duas fichas NCM, NBS, LC 116, cTribNac, duas cClassTrib e CST IBS/CBS. 17 destinos de âncora, canônicas corretas, valores gerais nas oito fichas amostradas. Edge real a 390/1.366 px, 20 respostas HTTP 200, zero overflow e violações axe.
- `pnpm test` → 74 arquivos, 305 testes aprovados. `pnpm verificar` e tsc do site → exit 0. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 144 testes aprovados. Documentação da área e [ficha IBS/CBS](fontes/ibs-cbs-parametros.md) atualizadas. Layout Órbita preservado. Hipóteses específicas, referências futuras e conferência integral dos vínculos permanecem em aberto.

### 22/12/2026 — Codex — integração da Tarefa 14

- Primeira etapa da Tarefa 14 integrada à main e enviada ao GitHub com as pendências específicas preservadas. GitHub Actions desativado. Próxima tarefa autorizada: 15.

### 22/12/2026 — Codex — primeira etapa da Tarefa 15

- Integração da primeira etapa da Tarefa 14 por fast-forward e push atômico de main/plano-5, referências GitHub confirmadas em `86cb930`. GitHub Actions desativado.
- `pnpm importar --fonte 'camara-is-2027,nfe-ncmis,nfe-cclasstribis' --forcar --local` em pasta de validação e em dados/ → quatro CSVs canônicos idênticos desconsiderando a data de observação, sem mudança de dados. Código 200013 permanece com data original; conferidos o IT 2026.004 e o Anexo VI oficial, vinculados à ficha. Nenhuma correção presumida de valor.
- TDD dos registros completos do IS na ficha NCM, destaque, zero, ausências, paginação do histórico e busca por sigla/código colados. `pnpm base --saida saida/tarefa15-plano5/indagatrix.sqlite` → exit 0. 117 NCMs, 149 linhas futuras, 32 destaques, 25 múltiplos, 98 ad valorem, 11 zeros, duas específicas, 51 variáveis e 39 com fim. Zero NCM vigente órfã, zero referência IV/V sem correspondência de valores e zero CST órfão.
- Build isolado de 124 rotas em `saida/tarefa15-plano5/dist-is`, incluindo todas as 117 fichas NCM com IS, amostra sem registro e seis rotas específicas. `conferir-is.mjs` → todas as 149 linhas verificadas no HTML, zero divergências, canônicas e fontes conferidas; máximos das 117 fichas de 769 nós e 12.040 bytes gzip. Edge em oito rotas reais, 390/1.366 px: 16 respostas HTTP 200, zero overflow ou violações axe.
- `pnpm verificar`, tsc do site → exit 0. `pnpm test` → 74 arquivos, 307 testes passaram. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 145 testes aprovados.
- Revisão inicial das bases dos Planos 1–4 em `saida/tarefa15-plano5/revisao-base.json`. Índice oficial TIPI 2027 segue anunciando os arquivos para breve. DIRBI: obtidas páginas 18–35 DOU de 07/12/2026, 187 itens identificados, salto impresso 124–149 confirmado visualmente na p. 30. Sijut RFB retornou aplicação sem conteúdo; obter a publicação oficial complementar 125–148 e extrair as colunas. Relatório de hashes e números `saida/tarefa15-plano5/dirbi-reconhecimento.json`. Sem importação DIRBI ou aprovação de exclusões.
- Documentos atualizados: ficha IS, TIPI, [revisão das pendências](fontes/revisao-pendencias-plano-5.md), FONTES, BUSCA-DE-FONTES, SITE, INDEX, ERROS_E_CORRECOES, plano e sprint. Tarefa 15 em andamento para os demais itens. Layout Órbita preservado.

### 22/12/2026 — Codex — integração da Tarefa 15

- Primeira etapa da Tarefa 15 integrada à main e enviada ao GitHub, preservando as fontes pendentes. GitHub Actions desativado. Próxima tarefa autorizada: 16.

### 22/12/2026 — Codex — primeira etapa da Tarefa 16

- Integração da primeira etapa da Tarefa 15 à main por fast-forward e push atômico das duas branches. Referências remotas confirmadas em `7bd1860`, Actions desativado.
- TDD de consulta estruturada por identidade, data, UF e filtros, com coleção de valores, vigência declarada, observação, fonte, vínculos e resumo. Matriz inicial NCM/CEST/TIPI/TEC/IS, UF/MVA/ICMS/FCP, NCM/NBS/cClassTrib/anexos, serviço/CST/cBenef e CFOP/regra documental. Contextos de operação/regime não resolvidos são sinalizados. O controlador assíncrono aceita somente a resposta da seleção atual, rejeita chave/contexto divergentes e descarta respostas atrasadas.
- `pnpm base --saida saida/tarefa16-plano5/indagatrix.sqlite` → exit 0. `node saida/tarefa16-plano5/conferir-contexto.mjs` → 17 consultas na base real, troca NCM 22030000/SP e 01022110/MG, vínculos inversos e orfandades preservados, 2.418 destinos distintos confrontados com enumeração estática. Relatório `saida/tarefa16-plano5/conferencia-contexto.json`. Nenhum arquivo estático ou fonte fiscal adicional.
- `pnpm verificar` e tsc do site → exit 0. `pnpm test` → 74 arquivos, 312 testes aprovados; `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 145 testes aprovados. Ajuste final da proveniência por UF revalidado com os 26 testes focais de dados e consulta real RJ: coleção cBenef vazia e fonte manual `sem-fonte`, separadamente. Documentação do [contrato de consulta](CONSULTAS_FISCAIS.md), arquitetura, INDEX, plano e sprint atualizada. Pendências: expandir auditoria, vínculos condicionais, complementos documentais e integrar carregamento paginado à interface futura. A coleta de fontes fiscais e o layout Órbita continuam preservados.

### 22/12/2026 — Codex — integração da Tarefa 16

- Primeira etapa da Tarefa 16 integrada à main e enviada ao GitHub. Pendências de auditoria e fontes preservadas. GitHub Actions desativado. Próxima tarefa autorizada: 17.

### 22/12/2026 — Codex — primeira etapa da Tarefa 17

- Integração por fast-forward e push atômico da primeira etapa da Tarefa 16; referências remotas main e plano-5 confirmadas em `6acca43`. Actions desativado.
- Catálogo ICMS e cinco consultas para cada UF (interno, interestadual, FCP legal, benefícios e observações do Portal DIFAL), parâmetros nacionais DIFAL, histórico, fonte e vigência declarada. Paginação de 60 registros, vínculos apenas quando há destino comprovado. Enumeração compartilhada entre rotas estáticas, sitemap geral e busca para ICMS e ST/MVA; identidades de GNRE, Simples Nacional e IBS/CBS também compartilhadas.
- TDD com ausência, zero, histórico, busca por UF e código e teste de navegador. `pnpm test` → 74 arquivos, 313 testes aprovados. `pnpm verificar` e `pnpm --filter @indagatrix/site exec tsc --noEmit` → exit 0. `pnpm --filter @indagatrix/site e2e --fully-parallel --workers=5` → 146 testes aprovados.
- Base real reaproveitada de `saida/tarefa16-plano5/indagatrix.sqlite` (dados fiscais inalterados). `node saida/tarefa17-plano5/build-icms.mjs` e `auditoria.mjs` → 178 páginas (1 índice, 2 DIFAL, 28 internas, 60 interestaduais, 27 FCP, 27 benefícios, 33 observações); 4.272 links da seção e canônicas sem erros, máximos de 10.658 bytes gzip e 1.010 nós. `destinos.mjs` → 5.466 links internos das coleções confrontados com rotas enumeradas, 1.617 destinos de busca novos ou ampliados, zero inválidos.
- `node saida/tarefa17-plano5/indice.mjs` → índice real de 1.999 arquivos e 53.781.893 bytes, consultas por ICMS SP, FCP São Paulo, GNRE 100056, Simples anexo IV, IBS CBS alíquotas e MVA 0302100 SP verificadas. Projeção a partir do último build de aproximadamente 93.490 arquivos (1.510 abaixo do limite); apuração efetiva e busca fria na Tarefa 18. Nenhuma exclusão de cobertura.
- Documentos afetados: SITE, INDEX, plano e sprint. Permanecem em aberto a matriz integral de atos/protocolos/versões, relações inversas e cobertura contra o inventário; fontes legais e pendências anteriores preservadas. Layout Órbita mantido.

### 22/12/2026 — Codex — integração da Tarefa 17

- Primeira etapa da Tarefa 17 integrada à main e enviada ao GitHub, preservadas as pendências de matriz integral. GitHub Actions desativado. Próxima tarefa autorizada: 18.
